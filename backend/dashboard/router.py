
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from core.database import get_db
from models.user import User

from authentication.dependencies import get_current_user

from dashboard.schemas import (
    DashboardSummary,
    RecentTransaction,
    CategorySummary,
    MonthlySummary,
)

from dashboard.service import (
    get_dashboard_summary,
    get_recent_transactions,
    get_category_summary,
    get_monthly_summary,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


# 1. Dashboard Summary
@router.get(
    "/summary",
    response_model=DashboardSummary
)
def read_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_dashboard_summary(
        db=db,
        user_id=current_user.id
    )


# 2. Recent Transactions
@router.get(
    "/recent-transactions",
    response_model=list[RecentTransaction]
)
def read_recent_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_recent_transactions(
        db=db,
        user_id=current_user.id
    )


# 3. Category Summary
@router.get(
    "/category-summary",
    response_model=list[CategorySummary]
)
def read_category_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_category_summary(
        db=db,
        user_id=current_user.id
    )


# 4. Monthly Summary
@router.get(
    "/monthly-summary",
    response_model=list[MonthlySummary]
)
def read_monthly_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_monthly_summary(
        db=db,
        user_id=current_user.id
    )
