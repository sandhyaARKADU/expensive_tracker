
from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


# 1. Overall financial summary
class ReportSummaryResponse(BaseModel):
    total_income: Decimal
    total_expenses: Decimal
    balance: Decimal


# 2. Daily report response
class DailyReportResponse(BaseModel):
    report_date: date
    total_income: Decimal
    total_expenses: Decimal


# 3. Monthly report response
class MonthlyReportResponse(BaseModel):
    month: str
    total_income: Decimal
    total_expenses: Decimal


# 4. Category-wise report response
class CategoryReportResponse(BaseModel):
    category: str
    total_amount: Decimal
