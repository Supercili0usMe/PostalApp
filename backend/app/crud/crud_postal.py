import random
import string
from typing import Optional, Sequence

from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.crud.base import CRUDBase
from app.models.postal import PostOffice, Shipment, ShipmentStatus
from app.schemas.post_office import PostOfficeCreate, PostOfficeUpdate
from app.schemas.shipment import ShipmentCreate, ShipmentUpdate

# --------------------------------------------------------------------
# Утилита для генерации трек-номера
# --------------------------------------------------------------------

def generate_tracking_number(length: int = 16) -> str:
    """Генерирует уникальный номер отслеживания (16 символов, A-Z, 0-9)."""
    characters = string.ascii_uppercase + string.digits
    return ''.join(random.choice(characters) for _ in range(length))

# ====================================================================
# 1. CRUD для PostOffice (Почтовое отделение)
# ====================================================================

class CRUDPostOffice(CRUDBase[PostOffice, PostOfficeUpdate, PostOfficeCreate]):
    """
    CRUD-операции для модели PostOffice.
    
    Наследует от CRUDBase, используя готовые методы:
    - create (создание)
    - get (получение по ID)
    - get_multi (получение списка)
    - update (обновление)
    - remove (удаление)
    """

    async def get_by_city(self, db: AsyncSession, *, city_name: str, skip: int = 0, limit: int = 100) -> Sequence[PostOffice]:
        """
        Получает список почтовых отделений в указанном городе (регистронезависимый поиск).
        """
        stmt = (
            select(self.model)
            .where(func.lower(self.model.city) == func.lower(city_name))
            .offset(skip)
            .limit(limit)
        )
        result = await db.execute(stmt)
        return result.scalars().all()
    
post_office = CRUDPostOffice(PostOffice)

# ====================================================================
# 2. CRUD для Shipment (Отправление).
# ====================================================================

class CRUDShipment(CRUDBase[Shipment, ShipmentCreate, ShipmentUpdate]):
    """
    CRUD-операции для модели Shipment.
    """

    async def get(self, db: AsyncSession, id: int) -> Shipment | None:
        """
        Получает посылку по ID, исключая удаленные.
        """
        from sqlalchemy import and_

        stmt = select(self.model).where(
            and_(
                self.model.id == id,
                self.model.deleted_at.is_(None)
            )
        )
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_multi(
        self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> list[Shipment]:
        """
        Получает список посылок с пагинацией, исключая удаленные.
        """
        stmt = select(self.model).where(
            self.model.deleted_at.is_(None)
        ).offset(skip).limit(limit)
        result = await db.execute(stmt)
        return result.scalars().all()

    async def create(self, db: AsyncSession, *, obj_in: ShipmentCreate) -> Shipment:
        """
        Создает новую посылку, автоматически генерируя номер отслеживания
        и устанавливая начальный статус (REGISTERED).
        """
        from sqlalchemy.orm import selectinload

        # 1. Генерация номера отслеживания
        tracking_number = generate_tracking_number()

        # 2. Создание словаря данных из Pydantic-схемы
        create_data = obj_in.model_dump()

        # 3. Установка дополнительных полей:
        create_data['tracking_number'] = tracking_number
        create_data['status'] = ShipmentStatus.REGISTERED # Начальный статус

        # 4. Создание и сохранение объекта
        db_obj = self.model(**create_data)
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj, ['sender', 'recipient'])

        return db_obj
    
    async def get_shipments_at_destination_office(
            self, db: AsyncSession, *, office_id: int, skip: int = 0, limit: int = 100
    ) -> Sequence[Shipment]:
        """
        Получает список посылок, которые в данный момент находятся
        в указанном отделении (destination_office_id).
        """
        stmt = (
            select(self.model)
            .where(
                and_(
                    self.model.destination_office_id == office_id,
                    self.model.deleted_at.is_(None)  # Исключаем удаленные
                )
            )
            .offset(skip)
            .limit(limit)
        )
        result = await db.execute(stmt)
        return result.scalars().all()

    async def remove(self, db: AsyncSession, *, id: int) -> Shipment:
        """
        Делает soft delete посылки вместо полного удаления.
        """
        from datetime import datetime

        db_obj = await db.get(self.model, id)
        if not db_obj:
            raise ValueError("Посылка не найдена")

        # Soft delete - устанавливаем deleted_at
        db_obj.deleted_at = datetime.now()
        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)

        return db_obj

shipment = CRUDShipment(Shipment)
