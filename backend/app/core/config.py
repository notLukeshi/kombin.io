"""Application configuration."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_ignore_empty=True, extra="ignore")

    app_env: str = "development"

    database_host: str = "localhost"
    database_port: int = 3306
    database_user: str = "konbini"
    database_password: str = "konbini_password"
    database_name: str = "konbini_inventory"

    SECRET_KEY: str = "change-me-to-a-long-random-string-at-least-32-chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480
    SESSION_COOKIE_NAME: str = "konbini_session"
    SESSION_COOKIE_SECURE: bool = False
    SESSION_COOKIE_HTTPONLY: bool = True
    SESSION_COOKIE_SAMESITE: str = "strict"

    BACKEND_CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]
    BACKEND_PUBLIC_URL: str = "http://localhost:8000"

    INITIAL_ADMIN_EMPLOYEE_CODE: str = "admin"
    INITIAL_ADMIN_PASSWORD: str = "admin12345"
    INITIAL_ADMIN_FIRST_NAME: str = "Store"
    INITIAL_ADMIN_LAST_NAME: str = "Admin"

    MINIO_ENDPOINT: str = "localhost:9000"
    MINIO_PUBLIC_ENDPOINT: str = "localhost:9000"
    MINIO_ROOT_USER: str = "minioadmin"
    MINIO_ROOT_PASSWORD: str = "minioadmin"
    MINIO_SECURE: bool = False
    MINIO_BUCKET_PRODUCTS: str = "konbini-products"

    @property
    def database_url(self) -> str:
        return (
            f"mysql+pymysql://{self.database_user}:{self.database_password}"
            f"@{self.database_host}:{self.database_port}/{self.database_name}"
        )


settings = Settings()
