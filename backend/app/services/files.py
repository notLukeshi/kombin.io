"""Product image upload to MinIO."""

from uuid import uuid4

from fastapi import UploadFile
from minio import Minio

from app.core.config import settings


def get_minio_client() -> Minio:
    return Minio(
        settings.MINIO_ENDPOINT,
        access_key=settings.MINIO_ROOT_USER,
        secret_key=settings.MINIO_ROOT_PASSWORD,
        secure=settings.MINIO_SECURE,
    )


def ensure_bucket(client: Minio) -> None:
    if not client.bucket_exists(settings.MINIO_BUCKET_PRODUCTS):
        client.make_bucket(settings.MINIO_BUCKET_PRODUCTS)
    # No public-read policy: images are served via the authenticated
    # /api/files/{path} endpoint (see app/api/files.py).


def upload_product_image(file: UploadFile) -> str:
    client = get_minio_client()
    ensure_bucket(client)
    ext = (file.filename or "image").split(".")[-1].lower()
    object_name = f"products/{uuid4().hex}.{ext}"
    client.put_object(
        settings.MINIO_BUCKET_PRODUCTS,
        object_name,
        file.file,
        length=-1,
        part_size=10 * 1024 * 1024,
        content_type=file.content_type or "application/octet-stream",
    )
    scheme = "https" if settings.MINIO_SECURE else "http"
    # Note: the bucket name is NOT in the URL — it's hardcoded in the
    # /api/files/{path} endpoint. The URL only contains the object key
    # (e.g. http://host:8081/api/files/products/xxx.webp).
    return f"{scheme}://{settings.MINIO_PUBLIC_ENDPOINT}/{object_name}"
