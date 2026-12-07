
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Date,
    DateTime,
    Numeric,
    ForeignKey,
    func,
)

from core.database import Base


class Expense(Base):
    __tablename__ = "expenses"

    # Primary key
    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    # Expense title
    title = Column(
        String(100),
        nullable=False
    )

    # Expense amount
    amount = Column(
        Float,
        nullable=False
    )

    # Expense category
    category = Column(
        String(50),
        nullable=False
    )

    # Expense date
    expense_date = Column(
        Date,
        nullable=False
    )

    # Optional description
    description = Column(
        String(255),
        nullable=True
    )

    # Expense owner
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Created timestamp
    created_at = Column(
        DateTime,
        server_default=func.current_timestamp()
    )

    # Decimal amount
    amount_decimal = Column(
        Numeric(12, 2),
        nullable=True
    )

    # Transaction type
    transaction_type = Column(
        String(10),
        nullable=False,
        server_default="expense",
        index=True
    )

    # Account reference
    account_id = Column(
        Integer,
        ForeignKey("accounts.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )

    # Recurring rule reference
    recurring_rule_id = Column(
        Integer,
        ForeignKey("recurring_rules.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )

    # Recurrence date
    recurrence_date = Column(
        Date,
        nullable=True
    )

    # Updated timestamp
    updated_at = Column(
        DateTime,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp()
    )
