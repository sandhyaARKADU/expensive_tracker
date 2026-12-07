
from sqlalchemy.orm import Session

from models.expense import Expense
from expenses.schemas import ExpenseCreate, ExpenseUpdate


# 1. Create a new expense
def create_expense(
    db: Session,
    expense_data: ExpenseCreate,
    user_id: int
):
    new_expense = Expense(
        title=expense_data.title,
        amount=float(expense_data.amount),
        amount_decimal=expense_data.amount,
        transaction_type=expense_data.transaction_type,
        category=expense_data.category,
        expense_date=expense_data.expense_date,
        description=expense_data.description,
        account_id=expense_data.account_id,
        user_id=user_id,
    )

    try:
        db.add(new_expense)
        db.commit()
        db.refresh(new_expense)
    except Exception:
        db.rollback()
        raise

    return new_expense


# 2. Get all expenses for a user
def get_all_expenses(
    db: Session,
    user_id: int
):
    return (
        db.query(Expense)
        .filter(Expense.user_id == user_id)
        .order_by(Expense.expense_date.desc())
        .all()
    )


# 3. Get one expense belonging to a user
def get_expense_by_id(
    db: Session,
    expense_id: int,
    user_id: int
):
    return (
        db.query(Expense)
        .filter(
            Expense.id == expense_id,
            Expense.user_id == user_id
        )
        .first()
    )


# 4. Update an existing expense
def update_expense(
    db: Session,
    expense: Expense,
    expense_data: ExpenseUpdate
):
    update_data = expense_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        if field == "amount":
            expense.amount = float(value)
            expense.amount_decimal = value
        else:
            setattr(expense, field, value)

    try:
        db.commit()
        db.refresh(expense)
    except Exception:
        db.rollback()
        raise

    return expense


# 5. Delete an expense
def delete_expense(
    db: Session,
    expense: Expense
):
    try:
        db.delete(expense)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return True
