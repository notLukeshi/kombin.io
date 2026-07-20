"""
Link product images to the database.

Updates ``product.image_url`` for the 32 seeded products
(JAN codes ``4901777000001``–``4901777000032``) so that each row points at
the corresponding object stored in the MinIO product bucket, using a
deterministic object name ``products/{jan_code}.webp``.

Configuration is loaded dynamically from environment variables, sourced from
``.env`` (preferred) or ``.env.example`` (fallback) at the project root.
No secrets are hardcoded.

Prerequisites
-------------
1. The Docker stack (or equivalent MariaDB + MinIO) is running and reachable
   from the host:

       docker compose up -d db minio

2. The 32 product images have been uploaded to MinIO under
   ``<bucket>/products/{jan_code}.webp`` (see the README or the upload
   snippet below).

3. ``PyMySQL`` is installed on the host::

       pip install pymysql

   (``python-dotenv`` is optional; if absent, a minimal built-in parser is
   used.)

MinIO upload snippet (run once before this script)
---------------------------------------------------
::

    docker cp ./images konbini-minio:/tmp/images
    docker exec konbini-minio mc alias set local http://localhost:9000 \
        "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD"
    docker exec konbini-minio mc mb --ignore-existing local/konbini-products
    docker exec konbini-minio mc anonymous set download local/konbini-products
    # then ``mc cp`` each image to ``local/konbini-products/products/{jan}.webp``

Usage
-----
::

    python scripts/link_product_images.py              # update the DB
    python scripts/link_product_images.py --dry-run    # preview, no writes
    python scripts/link_product_images.py --force      # overwrite non-null URLs
    python scripts/link_product_images.py --env-file .env.example
    python scripts/link_product_images.py --db-host 127.0.0.1 --db-port 3306

Exit codes
----------
0  success (or dry-run completed with no issues)
2  pre-flight failed (missing rows, or non-null image_url without --force)
3  unexpected row count for the seed range
4  an UPDATE affected a row count != 1 (rolled back)
5  post-update verification mismatch (rolled back)
1  unrecoverable error (connection, config, etc.)
"""

from __future__ import annotations

import argparse
import logging
import os
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

try:
    import pymysql  # type: ignore
except ImportError:  # pragma: no cover - surfaced to the user with guidance
    sys.stderr.write(
        "PyMySQL is required: pip install pymysql\n"
    )
    raise


# ---------------------------------------------------------------------------
# Static mapping: JAN code -> image filename.
# This is the canonical source of truth for which image belongs to which
# seeded product. The URL is built from the JAN code only (deterministic,
# idempotent); the filename is kept for auditability and error messages.
# ---------------------------------------------------------------------------
MAPPING: list[tuple[str, str]] = [
    ("4901777000001", "onigiri_tuna_mayo.webp"),
    ("4901777000002", "onigiri_salmon.webp"),
    ("4901777000003", "onigiri_umeboshi.webp"),
    ("4901777000004", "onigiri_mentaiko.webp"),
    ("4901777000005", "onigiri_teriyaki_chicken.webp"),
    ("4901777000006", "familymart_steamed_bun_pork.webp"),
    ("4901777000007", "familymart_steamed_bun_custard.webp"),
    ("4901777000008", "familymart_steamed_bun_pizza.webp"),
    ("4901777000009", "famichiki_original.webp"),
    ("4901777000010", "famichiki_spicy.webp"),
    ("4901777000011", "karaage_chicken_3pc.webp"),
    ("4901777000012", "famichiki_cheese.webp"),
    ("4901777000013", "nissin_cup_noodle_seafood.webp"),
    ("4901777000014", "sapporo_ichiban_miso_ramen.webp"),
    ("4901777000015", "maruchan_seimen_soy_sauce.webp"),
    ("4901777000016", "itoen_oi_ocha_green_tea_500ml.webp"),
    ("4901777000017", "suntory_boss_coffee_can.webp"),
    ("4901777000018", "coca-cola_500ml.webp"),
    ("4901777000019", "pocari_sweat_500ml.webp"),
    ("4901777000020", "familymart_cafe_latte.webp"),
    ("4901777000021", "pocky_chocolate.webp"),
    ("4901777000022", "pringles_original.webp"),
    ("4901777000023", "kitkat_matcha.webp"),
    ("4901777000024", "meiji_milk_chocolate.webp"),
    ("4901777000025", "calbee_jagariko_salad.webp"),
    ("4901777000026", "familymart_cream_puff.webp"),
    ("4901777000027", "melon_pan.webp"),
    ("4901777000028", "yakisoba_pan.webp"),
    ("4901777000029", "egg_salad_sandwich.webp"),
    ("4901777000030", "tuna_corn_sandwich.webp"),
    ("4901777000031", "familymart_pudding.webp"),
    ("4901777000032", "familymart_strawberry_parfait.webp"),
]

SEED_JAN_MIN = "4901777000001"
SEED_JAN_MAX = "4901777000032"
EXPECTED_SEED_ROWS = 32

log = logging.getLogger("link_product_images")


# ---------------------------------------------------------------------------
# Environment loading
# ---------------------------------------------------------------------------
def _parse_env_file(path: Path) -> dict[str, str]:
    """Minimal ``.env`` parser (no external dependency)."""
    env: dict[str, str] = {}
    if not path.is_file():
        return env
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip()
        if len(value) >= 2 and value[0] in "\"'" and value[-1] == value[0]:
            value = value[1:-1]
        env[key] = value
    return env


def _try_dotenv(path: Path) -> bool:
    """Use python-dotenv if available; return True if it loaded something."""
    try:
        from dotenv import load_dotenv  # type: ignore
    except ImportError:
        return False
    if path.is_file():
        load_dotenv(dotenv_path=path, override=False)
        return True
    return False


def load_environment(env_file: Path | None) -> Path:
    """Load env vars from ``.env`` (preferred) or ``.env.example``.

    Priority (highest first):
      1. real process environment (``os.environ``)
      2. values from the chosen file (do not override existing env vars)

    Returns the file that was used.
    """
    project_root = Path(__file__).resolve().parent.parent
    candidates: Iterable[Path]
    if env_file is not None:
        candidates = [env_file]
    else:
        candidates = [project_root / ".env", project_root / ".env.example"]

    used = None
    for cand in candidates:
        if not cand.is_file():
            continue
        if _try_dotenv(cand):
            used = cand
            break
        # fall back to the built-in parser
        for k, v in _parse_env_file(cand).items():
            os.environ.setdefault(k, v)
        used = cand
        break

    if used is None:
        used = project_root / ".env.example"
        log.warning(
            "No env file found at %s; relying on process environment and "
            "built-in defaults.", project_root
        )
    else:
        log.info("Loaded environment from %s", used)
    return used


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
def _env_bool(name: str, default: bool) -> bool:
    raw = os.environ.get(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Config:
    db_host: str
    db_port: int
    db_user: str
    db_password: str
    db_name: str
    minio_public_endpoint: str
    minio_secure: bool
    minio_bucket: str

    @classmethod
    def from_env(cls, args: argparse.Namespace) -> "Config":
        # DB host: this script runs from the HOST, so the Docker-internal
        # hostname ``db`` is not reachable. We default to 127.0.0.1 unless the
        # user explicitly provides DATABASE_HOST/LINK_DB_HOST and it is not the
        # container-only value.
        env_host = os.environ.get("LINK_DB_HOST") or os.environ.get("DATABASE_HOST")
        if env_host in (None, "db", "minio"):
            db_host = "127.0.0.1"
            if env_host in ("db", "minio"):
                log.info(
                    "DATABASE_HOST=%r is a container-internal hostname; "
                    "using 127.0.0.1 to reach the published port from the host.",
                    env_host,
                )
        else:
            db_host = env_host

        return cls(
            db_host=args.db_host or db_host,
            db_port=args.db_port or int(os.environ.get("DATABASE_PORT", "3306")),
            db_user=os.environ.get("DATABASE_USER")
            or os.environ.get("MYSQL_USER", "konbini"),
            db_password=os.environ.get("DATABASE_PASSWORD")
            or os.environ.get("MYSQL_PASSWORD", "konbini_password"),
            db_name=os.environ.get("DATABASE_NAME")
            or os.environ.get("MYSQL_DATABASE", "konbini_inventory"),
            minio_public_endpoint=os.environ.get(
                "MINIO_PUBLIC_ENDPOINT", "localhost:9000"
            ),
            minio_secure=_env_bool("MINIO_SECURE", False),
            minio_bucket=os.environ.get(
                "MINIO_BUCKET_PRODUCTS", "konbini-products"
            ),
        )

    def image_url_for(self, jan: str) -> str:
        scheme = "https" if self.minio_secure else "http"
        return (
            f"{scheme}://{self.minio_public_endpoint}"
            f"/{self.minio_bucket}/products/{jan}.webp"
        )


# ---------------------------------------------------------------------------
# Core logic
# ---------------------------------------------------------------------------
UPDATE_SQL = (
    "UPDATE `product` "
    "SET `image_url` = %s, `updated_at` = NOW() "
    "WHERE `jan_code` = %s"
)
GUARD_SQL = "SELECT `image_url` FROM `product` WHERE `jan_code` = %s"
SEED_RANGE_SQL = (
    "SELECT `id`, `jan_code`, `name`, `image_url` "
    "FROM `product` "
    "WHERE `jan_code` BETWEEN %s AND %s "
    "ORDER BY `id`"
)
NON_SEED_SQL = (
    "SELECT `id`, `jan_code`, `image_url` "
    "FROM `product` "
    "WHERE `jan_code` NOT BETWEEN %s AND %s "
    "ORDER BY `id`"
)


def run(cfg: Config, *, dry_run: bool, force: bool) -> int:
    conn = pymysql.connect(
        host=cfg.db_host,
        port=cfg.db_port,
        user=cfg.db_user,
        password=cfg.db_password,
        database=cfg.db_name,
        charset="utf8mb4",
        autocommit=False,
    )
    try:
        with conn.cursor() as cur:
            # ---- Pre-flight -------------------------------------------------
            log.info("== Pre-flight check ==")
            pre_issues: list[str] = []
            for jan, fname in MAPPING:
                cur.execute(GUARD_SQL, (jan,))
                row = cur.fetchone()
                if row is None:
                    pre_issues.append(f"  {jan} ({fname}): ROW NOT FOUND")
                elif row[0] is not None and not force:
                    pre_issues.append(
                        f"  {jan} ({fname}): image_url already set = {row[0]!r}"
                    )
            if pre_issues:
                if dry_run:
                    # Dry-run never writes, so the guard is informational only.
                    log.warning(
                        "Pre-flight notes (dry-run, no writes will happen):"
                    )
                    for line in pre_issues:
                        log.warning("%s", line)
                    log.warning(
                        "Without --force, a real run would abort here. "
                        "Pass --force to overwrite non-null image_url values."
                    )
                else:
                    log.error("Pre-flight FAILED — no writes performed:")
                    for line in pre_issues:
                        log.error("%s", line)
                    log.error(
                        "Pass --force to overwrite non-null image_url values."
                    )
                    conn.rollback()
                    return 2
            else:
                log.info("  All %d target rows present and ready.", len(MAPPING))

            cur.execute(SEED_RANGE_SQL, (SEED_JAN_MIN, SEED_JAN_MAX))
            pre_rows = cur.fetchall()
            if len(pre_rows) != EXPECTED_SEED_ROWS:
                log.error(
                    "Pre-update seed rows = %d (expected %d). Aborting.",
                    len(pre_rows), EXPECTED_SEED_ROWS,
                )
                conn.rollback()
                return 3
            log.info("  Pre-update seed rows matched: %d", len(pre_rows))

            # ---- Preview / dry-run -----------------------------------------
            log.info("== Planned UPDATEs ==")
            for jan, fname in MAPPING:
                log.info("  %s  %-42s  -> %s", jan, fname, cfg.image_url_for(jan))

            if dry_run:
                log.info("== Dry-run: no writes performed. ==")
                conn.rollback()
                return 0

            # ---- Execute UPDATEs (single transaction) ----------------------
            log.info("== Executing UPDATEs (single transaction) ==")
            updated = 0
            for jan, fname in MAPPING:
                url = cfg.image_url_for(jan)
                cur.execute(UPDATE_SQL, (url, jan))
                rc = cur.rowcount
                if rc != 1:
                    log.error(
                        "  ABORT on %s (%s): rowcount=%d (expected 1). Rolling back.",
                        jan, fname, rc,
                    )
                    conn.rollback()
                    return 4
                updated += 1
                log.info("  OK  %s  %s", jan, url)

            # ---- In-transaction verification -------------------------------
            log.info("== In-transaction verification ==")
            cur.execute(SEED_RANGE_SQL, (SEED_JAN_MIN, SEED_JAN_MAX))
            post_rows = cur.fetchall()
            bad: list[str] = []
            for _pid, jan, _name, url in post_rows:
                expected = cfg.image_url_for(jan)
                if url != expected:
                    bad.append(
                        f"  jan={jan} got={url!r} expected={expected!r}"
                    )
            if bad:
                log.error("Verification FAILED — rolling back:")
                for line in bad:
                    log.error("%s", line)
                conn.rollback()
                return 5
            log.info("  All %d rows have the expected image_url.", len(post_rows))

            # ---- Confirm non-seed rows are untouched -----------------------
            cur.execute(NON_SEED_SQL, (SEED_JAN_MIN, SEED_JAN_MAX))
            other_rows = cur.fetchall()
            log.info("  Non-seed rows untouched: %d", len(other_rows))
            for pid, jan, url in other_rows:
                log.info("    id=%d jan=%s image_url=%r", pid, jan, url)

            conn.commit()
            log.info("== COMMIT successful. %d rows updated. ==", updated)
            return 0
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------
def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="link_product_images.py",
        description=(
            "Link the 32 seeded product images to the database by setting "
            "product.image_url to the corresponding MinIO object URL. "
            "Configuration is read from .env (or .env.example)."
        ),
    )
    p.add_argument(
        "--env-file", type=Path, default=None,
        help="Path to an env file (default: .env if present, else .env.example).",
    )
    p.add_argument(
        "--db-host", default=None,
        help="MariaDB host from the host perspective (default: 127.0.0.1).",
    )
    p.add_argument(
        "--db-port", type=int, default=None,
        help="MariaDB port (default: DATABASE_PORT env or 3306).",
    )
    p.add_argument(
        "--dry-run", action="store_true",
        help="Preview the planned UPDATEs without writing to the database.",
    )
    p.add_argument(
        "--force", action="store_true",
        help="Overwrite image_url even when it is already non-null.",
    )
    p.add_argument(
        "-v", "--verbose", action="count", default=0,
        help="Increase log verbosity (-v info, -vv debug).",
    )
    return p


def configure_logging(verbosity: int) -> None:
    level = logging.WARNING
    if verbosity >= 1:
        level = logging.INFO
    if verbosity >= 2:
        level = logging.DEBUG
    logging.basicConfig(
        level=level,
        format="%(asctime)s %(levelname)s %(message)s",
        datefmt="%H:%M:%S",
    )


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    configure_logging(args.verbose)
    load_environment(args.env_file)
    cfg = Config.from_env(args)
    log.info(
        "Config: db=%s:%d db_name=%s bucket=%s public_endpoint=%s secure=%s",
        cfg.db_host, cfg.db_port, cfg.db_name,
        cfg.minio_bucket, cfg.minio_public_endpoint, cfg.minio_secure,
    )
    if args.dry_run:
        log.info("Dry-run mode active — no database writes will occur.")
    return run(cfg, dry_run=args.dry_run, force=args.force)


if __name__ == "__main__":
    sys.exit(main())
