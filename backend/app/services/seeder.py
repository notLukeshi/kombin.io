"""Seed the minimum data needed for a usable development database."""

from datetime import datetime

from sqlmodel import Session, select

from app.core.security import hash_password
from app.models.domain import Category, Staff, StaffRole


DEFAULT_ROLES = [
    {"code": "clerk", "name": "Clerk", "power_level": 10},
    {"code": "manager", "name": "Manager", "power_level": 50},
    {"code": "admin", "name": "Admin", "power_level": 99},
]

DEFAULT_CATEGORIES = [
    {"code": "rice_balls",      "name": "Rice Balls"},
    {"code": "steamed_buns",    "name": "Steamed Buns"},
    {"code": "fried_foods",     "name": "Fried Foods"},
    {"code": "instant_noodles", "name": "Instant Noodles"},
    {"code": "beverages",       "name": "Beverages"},
    {"code": "snacks_sweets",   "name": "Snacks & Sweets"},
    {"code": "pastries_bread",  "name": "Pastries & Bread"},
    {"code": "sandwiches",      "name": "Sandwiches"},
    {"code": "desserts",        "name": "Desserts"},
]

DEMO_STAFF = [
    {
        "role_code": "admin",
        "employee_code": "admin",
        "first_name": "Store",
        "last_name": "Admin",
        "password": "admin12345",
    },
    {
        "role_code": "manager",
        "employee_code": "manager",
        "first_name": "Demo",
        "last_name": "Manager",
        "password": "manager12345",
    },
    {
        "role_code": "clerk",
        "employee_code": "clerk",
        "first_name": "Demo",
        "last_name": "Clerk",
        "password": "clerk12345",
    },
]


def seed_defaults(session: Session) -> None:
    for role_data in DEFAULT_ROLES:
        role = session.exec(select(StaffRole).where(StaffRole.code == role_data["code"])).first()
        if not role:
            session.add(StaffRole(**role_data))

    for category_data in DEFAULT_CATEGORIES:
        category = session.exec(select(Category).where(Category.code == category_data["code"])).first()
        if not category:
            session.add(Category(**category_data))

    session.commit()

    now = datetime.utcnow()
    for demo in DEMO_STAFF:
        existing = session.exec(
            select(Staff).where(Staff.employee_code == demo["employee_code"])
        ).first()
        if existing:
            continue
        role = session.exec(select(StaffRole).where(StaffRole.code == demo["role_code"])).one()
        session.add(
            Staff(
                role_id=role.id,
                employee_code=demo["employee_code"],
                first_name=demo["first_name"],
                last_name=demo["last_name"],
                password_hash=hash_password(demo["password"]),
                is_active=True,
                created_at=now,
                updated_at=now,
            )
        )
    session.commit()
