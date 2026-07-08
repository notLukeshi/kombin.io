from pydantic import BaseModel


class RoleRead(BaseModel):
    id: int
    code: str
    name: str
    power_level: int


class StaffRead(BaseModel):
    id: int
    role_id: int
    employee_code: str
    first_name: str
    last_name: str
    role_name: str
    role_code: str
    power_level: int
    is_active: bool
    transaction_count: int


class StaffCreate(BaseModel):
    employee_code: str
    first_name: str
    last_name: str
    password: str
    role_id: int


class StaffUpdate(BaseModel):
    employee_code: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    password: str | None = None
    role_id: int | None = None
    is_active: bool | None = None
