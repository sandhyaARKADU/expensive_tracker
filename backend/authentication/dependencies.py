
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt.exceptions import PyJWTError
from sqlalchemy.orm import Session

from core.database import get_db
from models.user import User
from authentication.security import verify_access_token


# Read Bearer token from Authorization header
bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 1. Get JWT token
    token = credentials.credentials

    # 2. Verify JWT token
    try:
        payload = verify_access_token(token)

        # 3. Extract user ID from token
        user_id = int(payload.get("sub"))

        if user_id <= 0:
            raise ValueError("Invalid user ID")

    except (PyJWTError, TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 4. Find user in MySQL database
    user = db.query(User).filter(User.id == user_id).first()

    # 5. Check whether user exists
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 6. Return authenticated user
    return user
