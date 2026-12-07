
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from core.database import get_db
from models.user import User

from authentication.dependencies import get_current_user

from history.schemas import HistoryResponse
from history.service import get_transaction_history


router = APIRouter(
    prefix="/history",
    tags=["History"]
)


# 1. Get transaction history with filters
@router.get(
    "/",
    response_model=list[HistoryResponse]
)
def read_transaction_history(
    search: Optional[str] = Query(default=None),
    transaction_type: Optional[str] = Query(
        default=None,
        pattern="^(income|expense)$"
    ),
    category: Optional[str] = Query(default=None),
    start_date: Optional[date] = Query(default=None),
    end_date: Optional[date] = Query(default=None),

    db: Session = Depends(get_db),

    current_user: User = Depends(get_current_user)
):

    # 2. Validate date range
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date."
        )

    # 3. Get filtered transactions
    return get_transaction_history(
        db=db,
        user_id=current_user.id,
        search=search,
        transaction_type=transaction_type,
        category=category,
        start_date=start_date,
        end_date=end_date
    )
