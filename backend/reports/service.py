
from decimal import Decimal

from sqlalchemy import func, case, cast, Numeric
from sqlalchemy.orm import Session

from models.expense import Expense
from models.account import Account


# 1. Convert values into Decimal
def to_decimal(value):
    return Decimal(str(value or 0)).quantize(
        Decimal("0.01")
    )


# 2. Get accurate transaction amount
def get_amount_expression():
    return func.coalesce(
        Expense.amount_decimal,
        cast(Expense.amount, Numeric(12, 2))
    )


# 3. Get overall financial summary
def get_report_summary(db: Session, user_id: int):

    amount = get_amount_expression()

    total_income = (
        db.query(func.coalesce(func.sum(amount), 0))
        .filter(
            Expense.user_id == user_id,
            Expense.transaction_type == "income"
        )
        .scalar()
    )

    total_expenses = (
        db.query(func.coalesce(func.sum(amount), 0))
        .filter(
            Expense.user_id == user_id,
            Expense.transaction_type == "expense"
        )
        .scalar()
    )

    opening_balance = (
        db.query(func.coalesce(func.sum(Account.opening_balance), 0))
        .filter(
            Account.user_id == user_id,
            Account.is_active.is_(True)
        )
        .scalar()
    )

    total_income = to_decimal(total_income)
    total_expenses = to_decimal(total_expenses)
    opening_balance = to_decimal(opening_balance)

    balance = opening_balance + total_income - total_expenses

    return {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "balance": balance
    }


# 4. Get daily financial report
def get_daily_report(db: Session, user_id: int):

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
            Expense.expense_date.label("report_date"),
            func.sum(income_amount).label("total_income"),
            func.sum(expense_amount).label("total_expenses")
        )
        .filter(Expense.user_id == user_id)
        .group_by(Expense.expense_date)
        .order_by(Expense.expense_date.desc())
        .all()
    )

    return [
        {
            "report_date": row.report_date,
            "total_income": to_decimal(row.total_income),
            "total_expenses": to_decimal(row.total_expenses)
        }
        for row in results
    ]


# 5. Get monthly financial report
def get_monthly_report(db: Session, user_id: int):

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
            func.date_format(Expense.expense_date, "%Y-%m")
        )
        .order_by(
            func.date_format(Expense.expense_date, "%Y-%m").desc()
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


# 6. Get category-wise expense report
def get_category_report(db: Session, user_id: int):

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
