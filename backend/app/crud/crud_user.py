from typing import Optional, Sequence

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.crud.base import CRUDBase
from app.models import User
from app.schemas import UserCreate, UserUpdate
from app.core import get_password_hash

class CRUDUser(CRUDBase[User, UserCreate, UserUpdate]):
    """
    CRUD-операции для модели User.
    """

    async def get_by_email(self, db: AsyncSession, *, email: str) -> Optional[User]:
        """
        Получает пользователя по его email.
        """
        stmt = select(User).where(func.lower(User.email) == func.lower(email))
        result = await db.execute(stmt)
        return result.scalar_one_or_none()
    
    async def create(self, db: AsyncSession, *, obj_in: UserCreate) -> User:
        """
        Создает нового пользователя.

        Пароль хешируется перед записью в базу данных.
        """
        # Преобразуем Pydantic-схему в словарь
        obj_in_data = obj_in.model_dump()
        
        # 1. Извлекаем и хешируем пароль
        password = obj_in_data.pop("password")
        hashed_password = get_password_hash(password)

        # 2. Создаем словарь для ORM-модели, используя хешированный пароль
        db_obj_data = {
            **obj_in_data,
            "hashed_password": hashed_password
        }

        # 3. Создаем и добавляем объект в сессию
        db_obj = User(**db_obj_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        
        return db_obj

    async def get_multi(
        self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> Sequence[User]:
        """
        Получает несколько пользователей с пагинацией.
        """
        # Используем метод get_multi из CRUDBase
        return await super().get_multi(db, skip=skip, limit=limit)

    async def get_by_full_name(self, db: AsyncSession, *, full_name: str) -> Sequence[User]:
        """
        Получает пользователей по частичному совпадению полного имени.
        """
        # Используем оператор LIKE для поиска по части имени, регистронезависимо
        stmt = select(User).where(
            User.full_name.ilike(f"%{full_name}%")
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    async def update(self, db: AsyncSession, *, db_obj: User, obj_in: UserUpdate | dict) -> User:
        """
        Обновляет пользователя с правильной обработкой пароля.

        Пароль хешируется перед обновлением в базе данных.
        """
        # Преобразуем входные данные в словарь
        if isinstance(obj_in, dict):
            update_data = obj_in
        else:
            update_data = obj_in.model_dump(exclude_unset=True)

        # Если передан пароль, хешируем его
        if "password" in update_data:
            from app.core import get_password_hash
            password = update_data.pop("password")
            update_data["hashed_password"] = get_password_hash(password)

        # Используем метод update из базового класса
        return await super().update(db, db_obj=db_obj, obj_in=update_data)

# Экземпляр CRUD класса для удобного импорта
user = CRUDUser(User)