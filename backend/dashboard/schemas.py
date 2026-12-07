
from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


# 1. Dashboard Summary
class DashboardSummary(BaseModel):
    total_income: Decimal
    total_expenses: Decimal
    opening_balance: Decimal
    balance: Decimal


# 2. Recent Transaction
class RecentTransaction(BaseModel):
    id: int
    title: str
    amount: Decimal
    category: str
    transaction_type: str
    expense_date: date

    model_config = ConfigDict(from_attributes=True)


# 3. Category Summary
class CategorySummary(BaseModel):
    category: str
    total_amount: Decimal


# 4. Monthly Summary
class MonthlySummary(BaseModel):
    month: str
    total_income: Decimal
    total_expenses: Decimal
