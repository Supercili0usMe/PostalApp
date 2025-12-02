from typing import Any, Generic, Optional, Type, TypeVar, Sequence

from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import Base

ModelType = TypeVar("ModelType", bound=Base)
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)

class CRUDBase(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    """
    Базовый класс с CRUD операциями.
    """
    def __init__(self, model: Type[ModelType]) -> None:
        """
        :param model: Объект модели SQLAlchemy.
        """
        self.model = model
    
    async def get(self, db: AsyncSession, id: Any) -> Optional[ModelType]:
        """
        Получает объект по его первичному ключу (ID).
        """
        return await db.get(self.model, id)

    async def get_multi(
            self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> Sequence[ModelType]:
        """
        Получает список объектов с пагинацией.
        """
        stmt = select(self.model).offset(skip).limit(limit)
        result = await db.execute(stmt)
        # ИСПРАВЛЕНИЕ: Используем .scalars() (множественное число) вместо .scalar()
        return result.scalars().all()
    
    async def create(self, db: AsyncSession, *, obj_in: CreateSchemaType) -> ModelType:
        """
        Создает новый объект.
        """
        # Преобразуем Pydantic-схему в словарь
        obj_in_data = obj_in.model_dump(exclude_unset=True)
        # Создаем экземпляр модели
        db_obj = self.model(**obj_in_data)

        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)

        return db_obj
    
    async def update(
            self,
            db: AsyncSession,
            *,
            db_obj: ModelType,
            obj_in: UpdateSchemaType | dict[str, Any]
    ) -> ModelType:
        """
        Обновляет существующий объект.
        """
        obj_data = jsonable_encoder(db_obj)

        if isinstance(obj_in, dict):
            update_data = obj_in
        else:
            update_data = obj_in.model_dump(exclude_unset=True)
        
        # Обновляем атрибуты объекта
        for field in obj_data:
            if field in update_data:
                setattr(db_obj, field, update_data[field])
        
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        
        return db_obj

    async def remove(self, db: AsyncSession, *, id: int) -> ModelType:
        """
        Удаляет объект по ID.
        """
        db_obj = await db.get(self.model, id)
        if not db_obj:
            raise ValueError("Объект не найден")
        
        await db.delete(db_obj)
        await db.commit()
        
        return db_obj