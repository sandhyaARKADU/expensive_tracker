
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from core.database import get_db
from models.user import User

from authentication.dependencies import get_current_user

from reports.schemas import (
    ReportSummaryResponse,
    DailyReportResponse,
    MonthlyReportResponse,
    CategoryReportResponse
)

from reports.service import (
    get_report_summary,
    get_daily_report,
    get_monthly_report,
    get_category_report
)


router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)


# 1. Overall financial summary
@router.get(
    "/summary",
    response_model=ReportSummaryResponse
)
def read_report_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_report_summary(
        db=db,
        user_id=current_user.id
    )


# 2. Daily financial report
@router.get(
    "/daily",
    response_model=list[DailyReportResponse]
)
def read_daily_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_daily_report(
        db=db,
        user_id=current_user.id
    )


# 3. Monthly financial report
@router.get(
    "/monthly",
    response_model=list[MonthlyReportResponse]
)
def read_monthly_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_monthly_report(
        db=db,
        user_id=current_user.id
    )


# 4. Category-wise expense report
@router.get(
    "/category",
    response_model=list[CategoryReportResponse]
)
def read_category_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_category_report(
        db=db,
        user_id=current_user.id
    )
