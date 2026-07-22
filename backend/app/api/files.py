"""Authenticated file proxy for MinIO product images.

Replaces the previous public-read bucket policy + Caddy /img/* reverse proxy.
Images are now served through an authenticated endpoint so that only logged-in
users can access them.
"""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from minio.error import S3Error

from app.core.dependencies import get_current_user
from app.schemas.auth import StaffUser
from app.services.files import get_minio_client

router = APIRouter()

# Only image content types may be served. This prevents stored XSS via
# Content-Type spoofing (an authenticated staff member with upload rights
# could otherwise serve text/html from a product image URL).
_ALLOWED_CONTENT_TYPES = frozenset(
    {
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/svg+xml",
        "image/avif",
        "image/bmp",
        "image/tiff",
        "image/x-icon",
        "application/octet-stream",  # fallback when MinIO has no metadata
    }
)


@router.get("/files/{object_path:path}")
async def get_file(
    object_path: str,
    _: StaffUser = Depends(get_current_user),
):
    """Stream an object from the products bucket.

    The bucket name is hardcoded so the caller cannot read from arbitrary
    buckets — only objects within ``MINIO_BUCKET_PRODUCTS``. The URL does
    NOT include the bucket name (e.g. /api/files/products/xxx.webp).
    """
    # Defense-in-depth: MinIO rejects ".." server-side, but validate here too
    # so we return a clean 400 instead of relying on the upstream behavior.
    # Reject: ".." path components, Windows backslashes, leading "/", null bytes.
    if (
        ".." in object_path.split("/")
        or "\\" in object_path
        or object_path.startswith("/")
        or "\0" in object_path
    ):
        raise HTTPException(status_code=400, detail="Invalid object path.")

    client = get_minio_client()
    try:
        response = client.get_object("konbini-products", object_path)
    except S3Error as exc:
        if exc.code in {"NoSuchKey", "NoSuchObject"}:
            raise HTTPException(status_code=404, detail="File not found.")
        raise HTTPException(status_code=502, detail="Storage backend error.")

    content_type = response.headers.get("Content-Type", "application/octet-stream")
    if content_type not in _ALLOWED_CONTENT_TYPES:
        response.close()
        response.release_conn()
        raise HTTPException(status_code=403, detail="Unsupported file type.")

    # Async generator so the finally block runs on client disconnect too
    # (sync generators are abandoned by Starlette without cleanup).
    async def stream():
        try:
            for chunk in response.stream(1024 * 64):
                yield chunk
        finally:
            response.close()
            response.release_conn()

    # Images are immutable (UUID filenames) → safe to cache aggressively.
    # nosniff prevents the browser from interpreting a non-image as script.
    return StreamingResponse(
        stream(),
        media_type=content_type,
        headers={
            "Cache-Control": "private, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
        },
    )
