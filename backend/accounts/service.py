
from decimal import Decimal

from sqlalchemy.orm import Session
from sqlalchemy import func, case, cast, Numeric

from models.account import Account
from models.expense import Expense
from accounts.schemas import AccountCreate, AccountUpdate


# 1. Accurate transaction amount
def get_amount_expression():
    return func.coalesce(
        Expense.amount_decimal,
        cast(Expense.amount, Numeric(12, 2))
    )


# 2. Create Account
def create_account(
    db: Session,
    account_data: AccountCreate,
    user_id: int
):
    new_account = Account(
        name=account_data.name.strip(),
        account_type=account_data.account_type.strip().lower(),
        opening_balance=account_data.opening_balance,
        currency=account_data.currency.upper(),
        user_id=user_id
    )

    try:
        db.add(new_account)
        db.commit()
        db.refresh(new_account)
        return new_account

    except Exception:
        db.rollback()
        raise


# 3. Get Active Accounts, with optional inactive-account visibility for management
def get_all_accounts(
    db: Session,
    user_id: int,
    include_inactive: bool = False
):
    query = db.query(Account).filter(Account.user_id == user_id)
    if not include_inactive:
        query = query.filter(Account.is_active.is_(True))
    return query.order_by(Account.name.asc()).all()


# 4. Get Account By ID
def get_account_by_id(
    db: Session,
    account_id: int,
    user_id: int
):
    return (
        db.query(Account)
        .filter(
            Account.id == account_id,
            Account.user_id == user_id
        )
        .first()
    )


# 5. Update Account
def update_account(
    db: Session,
    account: Account,
    account_data: AccountUpdate
):
    update_data = account_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        if value is not None:
            if field == "name":
                value = value.strip()
            elif field == "account_type":
                value = value.strip().lower()
            elif field == "currency":
                value = value.upper()

            setattr(account, field, value)

    try:
        db.commit()
        db.refresh(account)
        return account

    except Exception:
        db.rollback()
        raise


# 6. Deactivate Account
def deactivate_account(db: Session, account: Account):
    account.is_active = False

    try:
        db.commit()
        db.refresh(account)
        return account

    except Exception:
        db.rollback()
        raise


# 7. Reactivate an account that already exists
def activate_account(db: Session, account: Account):
    account.is_active = True

    try:
        db.commit()
        db.refresh(account)
        return account
    except Exception:
        db.rollback()
        raise


# 8. Calculate Account Balance
def get_account_balance(
    db: Session,
    account_id: int,
    user_id: int
):
    amount = get_amount_expression()

    income_amount = case(
        (Expense.transaction_type == "income", amount),
        else_=Decimal("0.00")
    )

    expense_amount = case(
        (Expense.transaction_type == "expense", amount),
        else_=Decimal("0.00")
    )

    totals = (
        db.query(
            func.coalesce(func.sum(income_amount), 0),
            func.coalesce(func.sum(expense_amount), 0)
        )
        .filter(
            Expense.account_id == account_id,
            Expense.user_id == user_id
        )
        .first()
    )

    account = get_account_by_id(db, account_id, user_id)

    if not account:
        return None

    income = Decimal(str(totals[0] or 0))
    expenses = Decimal(str(totals[1] or 0))

    balance = (
        account.opening_balance
        + income
        - expenses
    )

    return {
        "account_id": account.id,
        "account_name": account.name,
        "opening_balance": account.opening_balance,
        "total_income": income,
        "total_expenses": expenses,
        "current_balance": balance,
        "currency": account.currency
    }
