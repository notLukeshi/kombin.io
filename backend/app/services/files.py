"""Product image upload to MinIO."""

import json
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
    policy = {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Effect": "Allow",
                "Principal": {"AWS": ["*"]},
                "Action": ["s3:GetObject"],
                "Resource": [f"arn:aws:s3:::{settings.MINIO_BUCKET_PRODUCTS}/*"],
            }
        ],
    }
    client.set_bucket_policy(settings.MINIO_BUCKET_PRODUCTS, json.dumps(policy))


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
    return f"{scheme}://{settings.MINIO_PUBLIC_ENDPOINT}/{settings.MINIO_BUCKET_PRODUCTS}/{object_name}"
