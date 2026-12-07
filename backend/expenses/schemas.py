
from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


# 1. Schema for creating an expense
class ExpenseCreate(BaseModel):

    title: str = Field(min_length=2, max_length=100)

    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)

    transaction_type: Literal["income", "expense"] = "expense"

    category: str = Field(min_length=1, max_length=50)

    expense_date: date

    description: Optional[str] = Field(
        default=None,
        max_length=255
    )

    # Optional account selection
    account_id: Optional[int] = Field(
        default=None,
        gt=0
    )

    @field_validator("title", "category", mode="before")
    @classmethod
    def trim_text(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("description", mode="before")
    @classmethod
    def clean_description(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value


# 2. Schema for updating an expense
class ExpenseUpdate(BaseModel):

    title: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    amount: Optional[Decimal] = Field(
        default=None,
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    transaction_type: Optional[Literal["income", "expense"]] = None

    category: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=50
    )

    expense_date: Optional[date] = None

    description: Optional[str] = Field(
        default=None,
        max_length=255
    )

    # Allows changing or unlinking an account
    account_id: Optional[int] = Field(
        default=None,
        gt=0
    )

    @model_validator(mode="before")
    @classmethod
    def reject_null_required_updates(cls, value):
        if isinstance(value, dict):
            non_nullable = {
                "title", "amount", "transaction_type", "category", "expense_date"
            }
            null_fields = [
                name
                for name in non_nullable
                if name in value and value[name] is None
            ]
            if null_fields:
                raise ValueError(f"These fields cannot be null: {', '.join(sorted(null_fields))}")
        return value

    @field_validator("title", "category", mode="before")
    @classmethod
    def trim_text(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("description", mode="before")
    @classmethod
    def clean_description(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value


# 3. Schema for returning expense details
class ExpenseResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    amount: float
    transaction_type: Literal["income", "expense"]
    category: str
    expense_date: date
    description: Optional[str] = None
    user_id: int
    account_id: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
