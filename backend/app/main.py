"""Konbini Inventory FastAPI application."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session

from app.api import auth, files, products, staff, transactions
from app.core.config import settings
from app.core.database import engine, init_db
from app.services.seeder import seed_defaults


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    with Session(engine) as session:
        seed_defaults(session)
    yield


app = FastAPI(
    title="Konbini Inventory API",
    description="Back-office inventory management API for a Japanese convenience store.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(products.router, prefix="/api", tags=["products"])
app.include_router(files.router, prefix="/api", tags=["files"])
app.include_router(transactions.router, prefix="/api", tags=["transactions"])
app.include_router(staff.router, prefix="/api", tags=["staff"])


@app.get("/health")
def health():
    return {"status": "healthy"}
