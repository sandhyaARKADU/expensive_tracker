
from decimal import Decimal

from sqlalchemy import func, case, cast, Numeric
from sqlalchemy.orm import Session

from models.expense import Expense
from models.account import Account


# Convert database amount into Decimal
def to_decimal(value):
    return Decimal(str(value or 0)).quantize(
        Decimal("0.01")
    )


# Use amount_decimal when available.
# Otherwise use the existing amount column.
def get_amount_expression():
    return func.coalesce(
        Expense.amount_decimal,
        cast(Expense.amount, Numeric(12, 2))
    )


# 1. Get Dashboard Summary
def get_dashboard_summary(db: Session, user_id: int):

    amount = get_amount_expression()

    # Calculate total income
    total_income = (
        db.query(func.coalesce(func.sum(amount), 0))
        .filter(
            Expense.user_id == user_id,
            Expense.transaction_type == "income"
        )
        .scalar()
    )

    # Calculate total expenses
    total_expenses = (
        db.query(func.coalesce(func.sum(amount), 0))
        .filter(
            Expense.user_id == user_id,
            Expense.transaction_type == "expense"
        )
        .scalar()
    )

    # Calculate active accounts opening balance
    opening_balance = (
        db.query(
            func.coalesce(func.sum(Account.opening_balance), 0)
        )
        .filter(
            Account.user_id == user_id,
            Account.is_active.is_(True)
        )
        .scalar()
    )

    total_income = to_decimal(total_income)
    total_expenses = to_decimal(total_expenses)
    opening_balance = to_decimal(opening_balance)

    # Calculate available balance
    balance = (
        opening_balance + total_income - total_expenses
    )

    return {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "opening_balance": opening_balance,
        "balance": balance
    }


# 2. Get Recent Transactions
def get_recent_transactions(
    db: Session,
    user_id: int,
    limit: int = 5
):

    transactions = (
        db.query(Expense)
        .filter(Expense.user_id == user_id)
        .order_by(
            Expense.expense_date.desc(),
            Expense.created_at.desc(),
            Expense.id.desc()
        )
        .limit(limit)
        .all()
    )

    return [
        {
            "id": transaction.id,
            "title": transaction.title,
            "amount": to_decimal(
                transaction.amount_decimal
                if transaction.amount_decimal is not None
                else transaction.amount
            ),
            "category": transaction.category,
            "transaction_type": transaction.transaction_type,
            "expense_date": transaction.expense_date
        }
        for transaction in transactions
    ]


# 3. Get Category-wise Expense Summary
def get_category_summary(db: Session, user_id: int):

    amount = get_amount_expression()

    results = (
        db.query(
            Expense.category,
            func.sum(amount).label("total_amount")
        )
        .filter(
            Expense.user_id == user_id,
            Expense.transaction_type == "expense"
        )
        .group_by(Expense.category)
        .order_by(func.sum(amount).desc())
        .all()
    )

    return [
        {
            "category": row.category,
            "total_amount": to_decimal(row.total_amount)
        }
        for row in results
    ]


# 4. Get Monthly Income and Expense Summary
def get_monthly_summary(db: Session, user_id: int):

    amount = get_amount_expression()

    income_amount = case(
        (Expense.transaction_type == "income", amount),
        else_=Decimal("0.00")
    )

    expense_amount = case(
        (Expense.transaction_type == "expense", amount),
        else_=Decimal("0.00")
    )

    results = (
        db.query(
            func.date_format(
                Expense.expense_date,
                "%Y-%m"
            ).label("month"),

            func.sum(income_amount).label("total_income"),

            func.sum(expense_amount).label("total_expenses")
        )
        .filter(Expense.user_id == user_id)
        .group_by(
            func.date_format(
                Expense.expense_date,
                "%Y-%m"
            )
        )
        .order_by(
            func.date_format(
                Expense.expense_date,
                "%Y-%m"
            )
        )
        .all()
    )

    return [
        {
            "month": row.month,
            "total_income": to_decimal(row.total_income),
            "total_expenses": to_decimal(row.total_expenses)
        }
        for row in results
    ]
