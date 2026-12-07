
from pydantic import BaseModel, ConfigDict, Field, field_validator


# ==========================================
# 1. Create Category Schema
# ==========================================

class CategoryCreate(BaseModel):

    name: str = Field(
        min_length=1,
        max_length=50
    )

    @field_validator("name", mode="before")
    @classmethod
    def clean_name(cls, value):
        return value.strip() if isinstance(value, str) else value


# ==========================================
# 2. Update Category Schema
# ==========================================

class CategoryUpdate(BaseModel):

    name: str = Field(
        min_length=1,
        max_length=50
    )

    @field_validator("name", mode="before")
    @classmethod
    def clean_name(cls, value):
        return value.strip() if isinstance(value, str) else value


# ==========================================
# 3. Category Response Schema
# ==========================================

class CategoryResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
