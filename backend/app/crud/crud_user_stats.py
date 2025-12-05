from datetime import datetime, date
from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.postal import PostOffice, Shipment, ShipmentStatus
from app.models.user import User

class CRUDUserStats:
    """
    CRUD-операции для получения статистики пользователя.
    Все методы используют ORM-запросы для подсчета данных конкретного пользователя.
    """

    async def get_user_stats(self, db: AsyncSession, user_id: int) -> dict:
        """
        Получает статистику посылок для конкретного пользователя.

        Args:
            db: Сессия базы данных
            user_id: ID пользователя

        Returns:
            dict: Словарь со статистикой пользователя
        """
        # 1. Активные посылки пользователя (все без статуса "Отменено" и "Доставлено")
        active_shipments_query = select(func.count(Shipment.id)).where(
            and_(
                or_(Shipment.sender_id == user_id, Shipment.recipient_id == user_id),
                Shipment.status != ShipmentStatus.DELIVERED,
                Shipment.status != ShipmentStatus.CANCELED,
                Shipment.deleted_at.is_(None)  # Исключаем удаленные
            )
        )

        # 2. Посылки пользователя в пути (статус "В пути")
        in_transit_query = select(func.count(Shipment.id)).where(
            and_(
                or_(Shipment.sender_id == user_id, Shipment.recipient_id == user_id),
                Shipment.status == ShipmentStatus.IS_TRANSIT,
                Shipment.deleted_at.is_(None)  # Исключаем удаленные
            )
        )

        # 3. Посылки пользователя, ожидающие выдачи (статус "Готово к выдаче")
        ready_for_pickup_query = select(func.count(Shipment.id)).where(
            and_(
                or_(Shipment.sender_id == user_id, Shipment.recipient_id == user_id),
                Shipment.status == ShipmentStatus.READY_TO_PICKUP,
                Shipment.deleted_at.is_(None)  # Исключаем удаленные
            )
        )

        # 4. Отменённые посылки пользователя (статус "Отменено")
        canceled_query = select(func.count(Shipment.id)).where(
            and_(
                or_(Shipment.sender_id == user_id, Shipment.recipient_id == user_id),
                Shipment.status == ShipmentStatus.CANCELED,
                Shipment.deleted_at.is_(None)  # Исключаем удаленные
            )
        )

        # Выполняем все запросы параллельно для оптимизации
        results = await db.execute(
            select(
                active_shipments_query.scalar_subquery().label('active_shipments'),
                in_transit_query.scalar_subquery().label('in_transit_shipments'),
                ready_for_pickup_query.scalar_subquery().label('ready_for_pickup_shipments'),
                canceled_query.scalar_subquery().label('canceled_shipments')
            )
        )

        row = results.first()

        return {
            'active_shipments': row.active_shipments or 0,
            'in_transit_shipments': row.in_transit_shipments or 0,
            'ready_for_pickup_shipments': row.ready_for_pickup_shipments or 0,
            'canceled_shipments': row.canceled_shipments or 0
        }

# Экземпляр CRUD класса для удобного импорта
user_stats = CRUDUserStats()
