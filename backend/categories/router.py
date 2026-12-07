
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from core.database import get_db
from authentication.dependencies import get_current_user

from categories.schemas import (
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse
)

from categories.service import (
    create_category,
    get_all_categories,
    get_category_by_id,
    update_category,
    delete_category
)


router = APIRouter(
    prefix="/categories",
    tags=["Categories"]
)


# 1. Create Category
@router.post(
    "/",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_new_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    try:
        return create_category(
            db,
            category_data,
            current_user.id
        )
    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Category already exists"
        )


# 2. Get All Categories
@router.get(
    "/",
    response_model=list[CategoryResponse]
)
def read_categories(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_all_categories(db, current_user.id)


# 3. Get Category By ID
@router.get(
    "/{category_id}",
    response_model=CategoryResponse
)
def read_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    category = get_category_by_id(
        db,
        category_id,
        current_user.id
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    return category


# 4. Update Category
@router.put(
    "/{category_id}",
    response_model=CategoryResponse
)
def update_existing_category(
    category_id: int,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    category = get_category_by_id(
        db,
        category_id,
        current_user.id
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    try:
        return update_category(db, category, category_data)
    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Category name already exists"
        )


# 5. Delete Category
@router.delete(
    "/{category_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_existing_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    category = get_category_by_id(
        db,
        category_id,
        current_user.id
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    delete_category(db, category)

    return Response(status_code=status.HTTP_204_NO_CONTENT)
