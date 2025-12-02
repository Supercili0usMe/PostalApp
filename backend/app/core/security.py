from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from passlib.context import CryptContext
from jose import jwt, JWTError

from app.core.config import settings
from app.schemas.token import TokenData

# ----------------------------------------------------------------------
# 1. Хеширование Паролей (Passlib)
# ----------------------------------------------------------------------

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Проверяем соответствие открытого пароля хешу.
    """
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """
    Создаём хеш для заданного пароля.
    """
    return pwd_context.hash(password)

# ----------------------------------------------------------------------
# 2. Управление JWT (JSON Web Tokens)
# ----------------------------------------------------------------------

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES

def create_access_token(
        data: dict[str, Any],
        expire_delta: Optional[timedelta] = None
) -> str:
    """
    Создаём JWT токен доступа.
    
    :param data: Данные, которые будут закодированы в полезную нагрузку (payload).
                 Должны содержать 'sub' (subject, email) и 'user_id'.
    :param expires_delta: Опциональное время жизни токена.
    :return: Закодированный JWT токен.
    """
    to_encode = data.copy()

    # 1. Время истечения токена (Expiration Time - exp)
    if expires_delta:
        expire = datetime.now(timezone.utc) + expire_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})

    # 2. Кодирование
    encoded_jwt = jwt.encode(
        to_encode,
        settings.SECRET_KEY,
        algorithm=ALGORITHM
    )
    return encoded_jwt

def decode_access_token(token: str) -> Optional[TokenData]:
    """
    Декодируем и проверяем JWT токен.

    :param token: JWT токен для проверки.
    :return: Объект TokenData с данными пользователя или None, если токен невалиден/истек.
    """
    try:
        # 1. Декодирование полезной нагрузки
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        # 2. Валидация данных с помощью Pydantic
        # 'sub' - это email, 'user_id' и 'role'
        email: str = payload.get("sub")
        user_id: int = payload.get("user_id")
        role: int = payload.get("role")

        if email is None or user_id is None:
            return None
        
        return TokenData(email=email, user_id=user_id, role=role)
    
    except JWTError:
        return None