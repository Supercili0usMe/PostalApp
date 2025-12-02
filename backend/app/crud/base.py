from typing import Any, Generic, Optional, Type, TypeVar, Dict, List, Sequence

from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

# Определения типов:
ModelType = TypeVar("ModelType", bound=Any)
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)


class CRUDBase(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    """
    Базовый класс для CRUD-операций.
    """
    def __init__(self, model: Type[ModelType]):
        """
        :param model: Объект модели SQLAlchemy.
        """
        self.model = model

    async def get(self, db: AsyncSession, id: Any) -> Optional[ModelType]:
        """
        Получает один объект по ID.
        """
        stmt = select(self.model).where(self.model.id == id)
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_multi(
        self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> Sequence[ModelType]:
        """
        Получает несколько объектов с пагинацией.
        """
        stmt = select(self.model).offset(skip).limit(limit)
        result = await db.execute(stmt)
        
        # *** ИСПРАВЛЕНИЕ ОШИБКИ 500 ***
        # Используем .scalars() (множественное число) для получения списка ORM-объектов.
        return result.scalars().all()

    async def create(self, db: AsyncSession, *, obj_in: CreateSchemaType) -> ModelType:
        """
        Создает новый объект в базе данных.
        """
        obj_in_data = obj_in.model_dump(exclude_unset=True)
        db_obj = self.model(**obj_in_data) 
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def update(
        self, db: AsyncSession, *, db_obj: ModelType, obj_in: UpdateSchemaType
    ) -> ModelType:
        """
        Обновляет существующий объект.
        """
        obj_data = jsonable_encoder(db_obj)
        update_data = obj_in.model_dump(exclude_unset=True)
        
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
        stmt = select(self.model).where(self.model.id == id)
        result = await db.execute(stmt)
        db_obj = result.scalar_one_or_none()
        
        if db_obj is None:
            # Лучше явно поднять исключение, если объект не найден
            raise ValueError(f"Объект {self.model.__name__} с ID {id} не найден.")

        await db.delete(db_obj)
        await db.commit()
        
        return db_obj