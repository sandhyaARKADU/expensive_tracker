
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from authentication.schemas import RegisterRequest
from authentication.security import hash_password, verify_password
from models.user import User


def register_user(db: Session, user_data: RegisterRequest):
    # 1. Check whether email already exists
    existing_user = (
        db.query(User)
        .filter(User.email == user_data.email)
        .first()
    )

    if existing_user:
        return None

    # 2. Hash the password
    hashed_password = hash_password(user_data.password)

    # 3. Create new user object
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=hashed_password,
    )

    # 4. Save user into MySQL
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        # A second registration may create the same email between the check
        # above and commit; report it as a normal duplicate instead of a 500.
        if db.query(User).filter(User.email == user_data.email).first():
            return None
        raise
    except Exception:
        db.rollback()
        raise

    return new_user


def authenticate_user(db: Session, email: str, password: str):
    # 1. Find user using email
    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user:
        return None

    # 2. Verify password
    password_is_valid = verify_password(
        password,
        user.hashed_password
    )

    if not password_is_valid:
        return None

    # 3. Return authenticated user
    return user
