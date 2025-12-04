from datetime import datetime, date
from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.postal import PostOffice, Shipment, ShipmentStatus
from app.models.user import User

class CRUDStats:
    """
    CRUD-операции для получения статистики системы.
    Все методы используют ORM-запросы для подсчета данных.
    """

    async def get_system_stats(self, db: AsyncSession) -> dict:
        """
        Получает полную статистику системы для дашборда администратора.

        Returns:
            dict: Словарь со всей статистикой
        """
        today = date.today()

        # 1. Все посылки (count(*)) - исключая удаленные
        total_shipments_query = select(func.count(Shipment.id)).where(
            Shipment.deleted_at.is_(None)
        )

        # 2. Активные посылки (все без статуса "Отменено" и "Доставлено")
        active_shipments_query = select(func.count(Shipment.id)).where(
            and_(
                Shipment.status != ShipmentStatus.DELIVERED,
                Shipment.status != ShipmentStatus.CANCELED,
                Shipment.deleted_at.is_(None)  # Исключаем удаленные
            )
        )

        # 3. Посылки в пути (статус "В пути")
        in_transit_query = select(func.count(Shipment.id)).where(
            and_(
                Shipment.status == ShipmentStatus.IS_TRANSIT,
                Shipment.deleted_at.is_(None)  # Исключаем удаленные
            )
        )

        # 4. Посылки, ожидающие выдачи (статус "Готово к выдаче")
        ready_for_pickup_query = select(func.count(Shipment.id)).where(
            and_(
                Shipment.status == ShipmentStatus.READY_TO_PICKUP,
                Shipment.deleted_at.is_(None)  # Исключаем удаленные
            )
        )

        # 5. Отменённые посылки (статус "Отменено")
        canceled_query = select(func.count(Shipment.id)).where(
            and_(
                Shipment.status == ShipmentStatus.CANCELED,
                Shipment.deleted_at.is_(None)  # Исключаем удаленные
            )
        )

        # 6. Общее количество пользователей
        total_users_query = select(func.count(User.id))

        # 7. Общее количество отделений
        total_offices_query = select(func.count(PostOffice.id))

        # 8. Доставлено (все посылки со статусом "Доставлено")
        delivered_query = select(func.count(Shipment.id)).where(
            and_(
                Shipment.status == ShipmentStatus.DELIVERED,
                Shipment.deleted_at.is_(None)  # Исключаем удаленные
            )
        )

        # Выполняем все запросы параллельно для оптимизации
        results = await db.execute(
            select(
                total_shipments_query.scalar_subquery().label('total_shipments'),
                active_shipments_query.scalar_subquery().label('active_shipments'),
                in_transit_query.scalar_subquery().label('in_transit_shipments'),
                ready_for_pickup_query.scalar_subquery().label('ready_for_pickup_shipments'),
                canceled_query.scalar_subquery().label('canceled_shipments'),
                total_users_query.scalar_subquery().label('total_users'),
                total_offices_query.scalar_subquery().label('total_offices'),
                delivered_query.scalar_subquery().label('delivered')
            )
        )

        row = results.first()

        return {
            'total_shipments': row.total_shipments or 0,
            'active_shipments': row.active_shipments or 0,
            'in_transit_shipments': row.in_transit_shipments or 0,
            'ready_for_pickup_shipments': row.ready_for_pickup_shipments or 0,
            'canceled_shipments': row.canceled_shipments or 0,
            'total_users': row.total_users or 0,
            'total_offices': row.total_offices or 0,
            'delivered': row.delivered or 0
        }

# Экземпляр CRUD класса для удобного импорта
stats = CRUDStats()
