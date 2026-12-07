
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

AccountType = Literal["savings", "current", "cash", "credit"]


# 1. Create Account Schema
class AccountCreate(BaseModel):

    name: str = Field(min_length=2, max_length=80)

    account_type: AccountType

    opening_balance: Decimal = Field(
        ge=0,
        max_digits=12,
        decimal_places=2
    )

    currency: Literal["INR"] = "INR"

    @field_validator("name", mode="before")
    @classmethod
    def clean_name(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("account_type", mode="before")
    @classmethod
    def normalize_account_type(cls, value):
        return value.strip().lower() if isinstance(value, str) else value

    @field_validator("currency", mode="before")
    @classmethod
    def normalize_currency(cls, value):
        return value.strip().upper() if isinstance(value, str) else value


# 2. Update Account Schema
class AccountUpdate(BaseModel):

    name: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=80
    )

    account_type: Optional[AccountType] = None

    currency: Optional[Literal["INR"]] = None

    @field_validator("name", mode="before")
    @classmethod
    def clean_name(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("account_type", mode="before")
    @classmethod
    def normalize_account_type(cls, value):
        return value.strip().lower() if isinstance(value, str) else value

    @field_validator("currency", mode="before")
    @classmethod
    def normalize_currency(cls, value):
        return value.strip().upper() if isinstance(value, str) else value


# 3. Account Response Schema
class AccountResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    account_type: str
    opening_balance: Decimal
    currency: str
    is_active: bool
