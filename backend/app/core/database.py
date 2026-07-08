"""Database session management."""

from sqlalchemy import text
from sqlmodel import Session, create_engine

from app.core.config import settings


engine = create_engine(settings.database_url, echo=False, pool_pre_ping=True)


def init_db() -> None:
    with Session(engine) as session:
        session.exec(text("SELECT 1"))


def get_session():
    with Session(engine) as session:
        yield session
