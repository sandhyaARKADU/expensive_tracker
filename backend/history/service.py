
from decimal import Decimal

from sqlalchemy import func, cast, Numeric
from sqlalchemy.orm import Session

from models.expense import Expense


# 1. Get transaction amount accurately
def get_amount_expression():

    return func.coalesce(
        Expense.amount_decimal,
        cast(Expense.amount, Numeric(12, 2))
    )


# 2. Get transaction history with filters
def get_transaction_history(
    db: Session,
    user_id: int,
    search: str = None,
    transaction_type: str = None,
    category: str = None,
    start_date=None,
    end_date=None
):

    amount = get_amount_expression()

    # Start database query
    query = (
        db.query(
            Expense,
            amount.label("display_amount")
        )
        .filter(Expense.user_id == user_id)
    )

    # 3. Search by transaction title
    if search:
        query = query.filter(
            Expense.title.ilike(f"%{search.strip()}%")
        )

    # 4. Filter by transaction type
    if transaction_type:
        query = query.filter(
            Expense.transaction_type == transaction_type.lower()
        )

    # 5. Filter by category
    if category:
        query = query.filter(
            Expense.category == category
        )

    # 6. Filter by starting date
    if start_date:
        query = query.filter(
            Expense.expense_date >= start_date
        )

    # 7. Filter by ending date
    if end_date:
        query = query.filter(
            Expense.expense_date <= end_date
        )

    # 8. Sort latest transactions first
    transactions = (
        query.order_by(
            Expense.expense_date.desc(),
            Expense.created_at.desc(),
            Expense.id.desc()
        )
        .all()
    )

    # 9. Prepare response data
    return [
        {
            "id": transaction.id,
            "title": transaction.title,
            "amount": (
                display_amount
                if display_amount is not None
                else Decimal("0.00")
            ),
            "category": transaction.category,
            "transaction_type": transaction.transaction_type,
            "expense_date": transaction.expense_date,
            "description": transaction.description
        }
        for transaction, display_amount in transactions
    ]
