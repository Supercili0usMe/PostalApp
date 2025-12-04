from typing import AsyncGenerator

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from jose import jwt, JWTError

from app.db.session import AsyncSessionLocal
from app.core.security import decode_access_token
from app.crud.crud_user import user as crud_user
from app.models.user import User
from app.core.config import settings

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/token"
)

# ----------------------------------------------------------------------
# 1. Зависимость для получения сессии БД
# ----------------------------------------------------------------------

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Создает и предоставляет асинхронную сессию базы данных.
    Сессия автоматически закрывается после использования.
    """
    async with AsyncSessionLocal() as session:
        yield session

# ----------------------------------------------------------------------
# 2. Зависимость для получения текущего пользователя
# ----------------------------------------------------------------------

async def get_current_user(
        db: AsyncSession = Depends(get_db),
        token: str = Depends(oauth2_scheme)
) -> User:
    """
    Извлекает и валидирует токен, возвращает объект User из БД.
    """
    credential_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Не удалось проверить учетные данные (Invalid credentials)",
        headers={"WWW-Authenticate": "Bearer"}
    )

    token_data = decode_access_token(token)

    if not token_data or not token_data.email:
        raise credential_exception
    
    current_user = await crud_user.get_by_email(db, email=token_data.email)

    if current_user is None:
        raise credential_exception
    
    return current_user

# ----------------------------------------------------------------------
# 3. Зависимости для проверки ролей
# ----------------------------------------------------------------------

def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """
    Возвращает активного пользователя.
    """
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Неактивный пользователь"
        )
    return current_user

def get_current_superuser(current_user: User = Depends(get_current_active_user)) -> User:
    """
    Возвращает суперпользователя (Админа).
    """

    if current_user.role < 2:  # 2 = ADMIN role
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Недостаточно прав для выполнения операции (требуется администратор)"
        )

    return current_user