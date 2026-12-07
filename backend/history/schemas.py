
from datetime import date
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict


# 1. Schema for returning transaction history
class HistoryResponse(BaseModel):

    id: int

    title: str

    amount: Decimal

    category: str

    transaction_type: str

    expense_date: date

    description: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
