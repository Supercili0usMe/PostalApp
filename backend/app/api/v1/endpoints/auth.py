from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.core.config import settings
from app.core.security import verify_password, create_access_token
from app.crud.crud_user import user as crud_user
from app.schemas.user import UserCreate, UserResponse
from app.schemas.token import Token

router = APIRouter()

@router.post("/token", response_model=Token, summary="Авторизация пользователя и получение JWT")
async def login_access_token(
    db: AsyncSession = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
):
    """
    Проверяет учетные данные (email и пароль) и возвращает JWT токен.
    
    **Входные данные (form-data):**
    - `username`: Email пользователя.
    - `password`: Пароль пользователя.
    """
    # 1. Поиск пользователя по email
    user = await crud_user.get_by_email(db, email=form_data.username)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Неправильный Email или пароль",
        )

    # 2. Проверка пароля
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Неправильный Email или пароль",
        )

    # 3. Проверка активности
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Пользователь неактивен",
        )

    # 4. Создание токена
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    token_payload = {
        "sub": user.email,
        "user_id": user.id,
        "role": user.role
    }

    access_token = create_access_token(
        data=token_payload, expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED, summary="Регистрация нового пользователя")
async def register_user(
    *,
    db: AsyncSession = Depends(get_db),
    user_in: UserCreate
):
    """
    Создает нового пользователя. Пароль автоматически хешируется.
    
    По умолчанию создает пользователя с ролью 0 (Клиент).
    """
    # 1. Проверка существования пользователя
    user = await crud_user.get_by_email(db, email=user_in.email)

    if user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Пользователь с таким Email уже существует.",
        )
    
    # 2. Создание пользователя
    new_user = await crud_user.create(db, obj_in=user_in)

    return new_user