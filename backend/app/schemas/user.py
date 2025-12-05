from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

# Базовая схема, содержит общие поля
class UserBase(BaseModel):
    email: EmailStr = Field(..., description="Электронная почта пользователя")
    full_name: Optional[str] = Field(None, max_length=100, description="Полное имя пользователя")
    is_active: bool = Field(True, description="Статус активности аккаунта")
    is_superuser: bool = Field(False, description="Статус суперпользователя")
    role: int = Field(0, description="Роль пользователя (0: Клиент, 1: Сотрудник, 2: Администратор)")

# Схема для создания (включает пароль)
class UserCreate(UserBase):
    password: str = Field(..., min_length=8, description="Пароль пользователя")

# Схема для обновления
class UserUpdate(UserBase):
    email: Optional[EmailStr] = None
    password: Optional[str] = Field(None, min_length=8, description="Новый пароль пользователя")
    full_name: Optional[str] = None
    is_active: Optional[bool] = None
    is_superuser: Optional[bool] = None
    role: Optional[int] = None

# Схема для ответа API
class UserResponse(UserBase):
    id: int = Field(..., description="Уникальный ID пользователя")
    created_at: Optional[datetime] = Field(None, description="Дата создания аккаунта")

    class Config:
        from_attributes = True