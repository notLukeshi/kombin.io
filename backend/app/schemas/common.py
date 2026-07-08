from pydantic import BaseModel


class Page(BaseModel):
    items: list
    total: int
    limit: int
    offset: int
