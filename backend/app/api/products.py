"""Product endpoints."""

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlmodel import Session

from app.core.database import get_session
from app.core.dependencies import get_current_user, require_power
from app.models.domain import Category, Product
from app.schemas.auth import StaffUser
from app.schemas.product import CategoryRead, ProductCreate, ProductRead, ProductUpdate
from app.services.files import upload_product_image
from app.services.products import create_product, list_products, product_to_read, update_product

router = APIRouter()


@router.get("/categories", response_model=list[CategoryRead])
def categories(session: Session = Depends(get_session), _: StaffUser = Depends(get_current_user)):
    return session.query(Category).order_by(Category.name).all()


@router.get("/products")
def products(
    search: str = "",
    status: str = "active",
    category_id: int | None = None,
    category_ids: str | None = None,
    limit: int = 100,
    offset: int = 0,
    session: Session = Depends(get_session),
    _: StaffUser = Depends(get_current_user),
):
    parsed_category_ids = [
        int(value)
        for value in (category_ids or "").split(",")
        if value.strip().isdigit()
    ]
    items, total = list_products(
        session,
        search=search,
        status=status,
        category_id=category_id,
        category_ids=parsed_category_ids or None,
        limit=limit,
        offset=offset,
    )
    return {"items": items, "total": total, "limit": limit, "offset": offset}


@router.post("/products", response_model=ProductRead)
def create(payload: ProductCreate, session: Session = Depends(get_session), _: StaffUser = Depends(require_power(50))):
    product = create_product(session, payload)
    category = session.get(Category, product.category_id)
    return product_to_read(product, category.name if category else "")


@router.patch("/products/{product_id}", response_model=ProductRead)
def update(product_id: int, payload: ProductUpdate, session: Session = Depends(get_session), _: StaffUser = Depends(require_power(50))):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    product = update_product(session, product, payload)
    category = session.get(Category, product.category_id)
    return product_to_read(product, category.name if category else "")


@router.post("/products/image")
def upload_image(file: UploadFile, _: StaffUser = Depends(require_power(50))):
    return {"image_url": upload_product_image(file)}
