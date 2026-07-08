from pydantic import BaseModel


class LoginRequest(BaseModel):
    employee_code: str
    password: str


class StaffUser(BaseModel):
    id: int
    employee_code: str
    first_name: str
    last_name: str
    role_code: str
    role_name: str
    power_level: int


class LoginResponse(BaseModel):
    user: StaffUser
