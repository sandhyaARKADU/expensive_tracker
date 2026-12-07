
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from core.database import get_db
from models.user import User
from models.account import Account
from models.category import Category
from authentication.dependencies import get_current_user

from expenses.schemas import (
    ExpenseCreate,
    ExpenseUpdate,
    ExpenseResponse,
)

from expenses.service import (
    create_expense,
    get_all_expenses,
    get_expense_by_id,
    update_expense,
    delete_expense,
)


router = APIRouter(
    prefix="/expenses",
    tags=["Expenses"]
)


# Validate account ownership and active status
def validate_account(
    db: Session,
    account_id: int,
    user_id: int
):
    account = (
        db.query(Account)
        .filter(
            Account.id == account_id,
            Account.user_id == user_id,
            Account.is_active.is_(True)
        )
        .first()
    )

    if not account:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or inactive account"
        )


def validate_category(
    db: Session,
    category_name: str,
    user_id: int
):
    category = (
        db.query(Category)
        .filter(
            Category.name == category_name,
            Category.user_id == user_id
        )
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Select a category that belongs to your account."
        )


# 1. Create Expense
@router.post(
    "/",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_new_expense(
    expense_data: ExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    validate_category(
        db,
        expense_data.category,
        current_user.id
    )

    if expense_data.account_id is not None:
        validate_account(
            db,
            expense_data.account_id,
            current_user.id
        )

    return create_expense(
        db=db,
        expense_data=expense_data,
        user_id=current_user.id
    )


# 2. Get All Expenses
@router.get(
    "/",
    response_model=list[ExpenseResponse]
)
def read_all_expenses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_all_expenses(
        db=db,
        user_id=current_user.id
    )


# 3. Get Expense By ID
@router.get(
    "/{expense_id}",
    response_model=ExpenseResponse
)
def read_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    expense = get_expense_by_id(
        db=db,
        expense_id=expense_id,
        user_id=current_user.id
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found"
        )

    return expense


# 4. Update Expense
@router.put(
    "/{expense_id}",
    response_model=ExpenseResponse
)
def edit_expense(
    expense_id: int,
    expense_data: ExpenseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    expense = get_expense_by_id(
        db=db,
        expense_id=expense_id,
        user_id=current_user.id
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found"
        )

    if (
        expense_data.category is not None
        and expense_data.category != expense.category
    ):
        validate_category(
            db,
            expense_data.category,
            current_user.id
        )

    # An unchanged link to an account that was later deactivated is valid. If the
    # user changes the account, only an active account owned by them is allowed.
    if (
        expense_data.account_id is not None
        and expense_data.account_id != expense.account_id
    ):
        validate_account(
            db,
            expense_data.account_id,
            current_user.id
        )

    return update_expense(
        db=db,
        expense=expense,
        expense_data=expense_data
    )


# 5. Delete Expense
@router.delete(
    "/{expense_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def remove_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    expense = get_expense_by_id(
        db=db,
        expense_id=expense_id,
        user_id=current_user.id
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found"
        )

    delete_expense(
        db=db,
        expense=expense
    )

    return None
