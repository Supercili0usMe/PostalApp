from typing import Optional, Sequence

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.crud.base import CRUDBase
from app.models.postal import PostOffice
from app.schemas.post_office import PostOfficeCreate, PostOfficeUpdate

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
        return result.scalar().all()
    
post_office = CRUDPostOffice(PostOffice)

# ====================================================================
# 2. CRUD для Shipment (Отправление).
# ====================================================================