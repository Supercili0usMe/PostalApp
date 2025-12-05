from typing import List

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_active_user, get_current_superuser
from app.crud.crud_user import user as crud_user
from app.schemas.user import UserResponse, UserUpdate
from app.models.user import User

router = APIRouter()

# ----------------------------------------------------------------------
# GET (Чтение) - Доступен АУТЕНТИФИЦИРОВАННЫМ пользователям
# ----------------------------------------------------------------------

@router.get("/me", response_model=UserResponse, summary="Получить данные текущего пользователя")
async def read_current_user(
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает информацию о текущем аутентифицированном пользователе.
    """
    return current_user

@router.get("/", response_model=List[UserResponse], summary="Получить список всех пользователей (Требуется: Аутентификация)")
async def read_all_users(
    db: AsyncSession = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=1000),
    # Доступен всем аутентифицированным пользователям для выбора отправителя/получателя
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает полный список всех пользователей с пагинацией. **Требуется Аутентификация.**
    Используется для выбора отправителя/получателя при создании посылок.
    """
    users = await crud_user.get_multi(db, skip=skip, limit=limit)
    return users

@router.get("/{user_id}", response_model=UserResponse, summary="Получить пользователя по ID (Требуется: Аутентификация)")
async def read_user_by_id(
    user_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает информацию об одном пользователе по его ID. **Требуется Аутентификация.**
    Используется для получения данных отправителя/получателя посылок.
    """
    user = await crud_user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Пользователь не найден"
        )
    return user

@router.put("/me", response_model=UserResponse, summary="Обновить профиль текущего пользователя")
async def update_current_user(
    user_in: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Обновляет профиль текущего аутентифицированного пользователя.
    Можно обновить: email, полное имя, пароль.
    """
    # Если обновляется email, проверяем уникальность
    if user_in.email and user_in.email != current_user.email:
        existing_user = await crud_user.get_by_email(db, email=user_in.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Пользователь с таким email уже существует"
            )

    user = await crud_user.update(db, db_obj=current_user, obj_in=user_in)
    return user