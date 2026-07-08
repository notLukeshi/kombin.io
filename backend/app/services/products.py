"""Product query and mutation helpers."""

from datetime import datetime

from sqlalchemy import func, or_
from sqlmodel import Session, select

from app.models.domain import Category, Product
from app.schemas.product import ProductCreate, ProductRead, ProductUpdate


def product_to_read(product: Product, category_name: str) -> ProductRead:
    return ProductRead(
        id=product.id or 0,
        jan_code=product.jan_code,
        category_id=product.category_id,
        category_name=category_name,
        name=product.name,
        price_yen=product.price_yen,
        stock_quantity=product.stock_quantity,
        description=product.description,
        image_url=product.image_url,
        is_active=product.is_active,
        created_at=product.created_at,
        updated_at=product.updated_at,
    )


def list_products(
    session: Session,
    search: str = "",
    status: str = "active",
    category_id: int | None = None,
    category_ids: list[int] | None = None,
    limit: int = 100,
    offset: int = 0,
):
    filters = []
    if status == "active":
        filters.append(Product.is_active == True)  # noqa: E712
    elif status == "inactive":
        filters.append(Product.is_active == False)  # noqa: E712
    if category_ids:
        filters.append(Product.category_id.in_(category_ids))
    elif category_id:
        filters.append(Product.category_id == category_id)
    if search:
        term = f"%{search}%"
        filters.append(or_(Product.name.like(term), Product.jan_code.like(term), Product.description.like(term)))

    base = select(Product, Category.name).join(Category, Product.category_id == Category.id).where(*filters)
    total = session.exec(select(func.count()).select_from(Product).where(*filters)).one()
    rows = session.exec(base.order_by(Product.updated_at.desc(), Product.id.desc()).offset(offset).limit(limit)).all()
    return [product_to_read(product, category_name) for product, category_name in rows], total


def create_product(session: Session, payload: ProductCreate) -> Product:
    now = datetime.utcnow()
    product = Product(**payload.model_dump(), created_at=now, updated_at=now)
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


def update_product(session: Session, product: Product, payload: ProductUpdate) -> Product:
    data = payload.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(product, key, value)
    product.updated_at = datetime.utcnow()
    session.add(product)
    session.commit()
    session.refresh(product)
    return product
