
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from core.database import get_db
from authentication.dependencies import get_current_user

from accounts.schemas import (
    AccountCreate,
    AccountUpdate,
    AccountResponse
)

from accounts.service import (
    create_account,
    get_all_accounts,
    get_account_by_id,
    update_account,
    deactivate_account,
    activate_account,
    get_account_balance
)


router = APIRouter(
    prefix="/accounts",
    tags=["Accounts"]
)


# 1. Create Account
@router.post(
    "/",
    response_model=AccountResponse,
    status_code=status.HTTP_201_CREATED
)
def create_new_account(
    account_data: AccountCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    try:
        return create_account(db, account_data, current_user.id)
    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "An account with this name already exists for this user. "
                "Check the account list before creating another one."
            )
        )


# 2. Get All Accounts
@router.get(
    "/",
    response_model=list[AccountResponse]
)
def read_accounts(
    include_inactive: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_all_accounts(db, current_user.id, include_inactive)


# 3. Get Account By ID
@router.get(
    "/{account_id}",
    response_model=AccountResponse
)
def read_account(
    account_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    account = get_account_by_id(
        db,
        account_id,
        current_user.id
    )

    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found"
        )

    return account


# 4. Get Account Balance
@router.get("/{account_id}/balance")
def read_account_balance(
    account_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    balance = get_account_balance(
        db,
        account_id,
        current_user.id
    )

    if not balance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found"
        )

    return balance


# 5. Update Account
@router.put(
    "/{account_id}",
    response_model=AccountResponse
)
def update_existing_account(
    account_id: int,
    account_data: AccountUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    account = get_account_by_id(
        db,
        account_id,
        current_user.id
    )

    if not account or not account.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active account not found"
        )

    return update_account(
        db,
        account,
        account_data
    )


# 6. Deactivate Account
@router.patch(
    "/{account_id}/deactivate",
    response_model=AccountResponse
)
def deactivate_existing_account(
    account_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    account = get_account_by_id(
        db,
        account_id,
        current_user.id
    )

    if not account or not account.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active account not found"
        )

    return deactivate_account(db, account)


# 7. Reactivate an existing account
@router.patch(
    "/{account_id}/activate",
    response_model=AccountResponse
)
def activate_existing_account(
    account_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    account = get_account_by_id(db, account_id, current_user.id)

    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Account not found"
        )

    if account.is_active:
        return account

    return activate_account(db, account)
