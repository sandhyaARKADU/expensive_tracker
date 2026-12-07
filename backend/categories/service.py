
from sqlalchemy.orm import Session

from models.category import Category
from models.expense import Expense


# 1. Create Category
def create_category(db: Session, category_data, user_id: int):
    try:
        new_category = Category(
            name=category_data.name.strip(),
            user_id=user_id
        )

        db.add(new_category)
        db.commit()
        db.refresh(new_category)

        return new_category

    except Exception:
        db.rollback()
        raise


# 2. Get All Categories
def get_all_categories(db: Session, user_id: int):
    return (
        db.query(Category)
        .filter(Category.user_id == user_id)
        .order_by(Category.name.asc())
        .all()
    )


# 3. Get Category By ID
def get_category_by_id(db: Session, category_id: int, user_id: int):
    return (
        db.query(Category)
        .filter(
            Category.id == category_id,
            Category.user_id == user_id
        )
        .first()
    )


# 4. Update Category
def update_category(db: Session, category, category_data):
    try:
        old_name = category.name
        new_name = category_data.name.strip()

        if old_name != new_name:
            # Expenses store the category label, so keep their labels in sync
            # when the owning user renames a category.
            (
                db.query(Expense)
                .filter(
                    Expense.user_id == category.user_id,
                    Expense.category == old_name
                )
                .update(
                    {Expense.category: new_name},
                    synchronize_session=False
                )
            )

        category.name = new_name

        db.commit()
        db.refresh(category)

        return category

    except Exception:
        db.rollback()
        raise


# 5. Delete Category
def delete_category(db: Session, category):
    try:
        db.delete(category)
        db.commit()

    except Exception:
        db.rollback()
        raise
