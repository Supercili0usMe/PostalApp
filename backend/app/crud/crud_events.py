from typing import List
from datetime import datetime, timedelta
from sqlalchemy import select, desc, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.postal import Shipment, ShipmentStatus
from app.models.user import User
from app.schemas.events import EventResponse, EventType

class CRUDEvents:
    """
    CRUD-операции для получения последних событий системы.
    События собираются из различных таблиц базы данных.
    """

    async def get_recent_events(self, db: AsyncSession, limit: int = 10) -> List[EventResponse]:
        """
        Получает последние события системы.

        Args:
            db: Сессия базы данных
            limit: Максимальное количество событий

        Returns:
            Список последних событий
        """
        from app.models.postal import PostOffice

        events = []

        # 1. Получаем последние доставленные посылки за последние 7 дней
        week_ago = datetime.now() - timedelta(days=7)
        delivered_shipments_query = (
            select(Shipment)
            .where(
                and_(
                    Shipment.delivered_at.isnot(None),
                    Shipment.delivered_at >= week_ago,
                    Shipment.deleted_at.is_(None)  # Исключаем удаленные
                )
            )
            .order_by(desc(Shipment.delivered_at))
            .limit(limit // 4)
        )

        delivered_result = await db.execute(delivered_shipments_query)
        delivered_shipments = delivered_result.scalars().all()

        for shipment in delivered_shipments:
            await db.refresh(shipment, ['receiver_office'])
            events.append(EventResponse(
                id=f"delivered_{shipment.id}",
                type=EventType.SHIPMENT_DELIVERED,
                title="Посылка доставлена",
                description=f"Посылка {shipment.tracking_number} доставлена в отделение {shipment.receiver_office.name if shipment.receiver_office else 'неизвестное'}",
                timestamp=shipment.delivered_at,
                color="green",
                tracking_number=shipment.tracking_number
            ))

        # 2. Получаем последние созданные посылки
        created_shipments_query = (
            select(Shipment)
            .where(Shipment.deleted_at.is_(None))  # Исключаем удаленные
            .order_by(desc(Shipment.created_at))
            .limit(limit // 4)
        )

        created_result = await db.execute(created_shipments_query)
        created_shipments = created_result.scalars().all()

        for shipment in created_shipments:
            events.append(EventResponse(
                id=f"created_{shipment.id}",
                type=EventType.SHIPMENT_CREATED,
                title="Посылка зарегистрирована",
                description=f"Зарегистрирована новая посылка {shipment.tracking_number}",
                timestamp=shipment.created_at,
                color="blue",
                tracking_number=shipment.tracking_number
            ))

        # 3. Получаем последние зарегистрированные пользователи
        recent_users_query = (
            select(User)
            .order_by(desc(User.created_at))
            .limit(limit // 4)
        )

        users_result = await db.execute(recent_users_query)
        recent_users = users_result.scalars().all()

        for user in recent_users:
            events.append(EventResponse(
                id=f"user_{user.id}",
                type=EventType.USER_REGISTERED,
                title="Новый пользователь",
                description=f"Зарегистрирован новый пользователь {user.full_name or user.email}",
                timestamp=user.created_at,
                color="purple"
            ))

        # 4. Получаем последние созданные отделения
        recent_offices_query = (
            select(PostOffice)
            .order_by(desc(PostOffice.created_at))
            .limit(limit // 6)
        )

        offices_result = await db.execute(recent_offices_query)
        recent_offices = offices_result.scalars().all()

        for office in recent_offices:
            events.append(EventResponse(
                id=f"office_{office.id}",
                type="office_created",
                title="Новое отделение",
                description=f"Создано новое отделение {office.name} в городе {office.city}",
                timestamp=office.created_at,
                color="teal"
            ))

        # 5. Получаем посылки с измененным статусом (кроме REGISTERED)
        status_changed_query = (
            select(Shipment)
            .where(
                and_(
                    Shipment.status != ShipmentStatus.REGISTERED,
                    Shipment.updated_at >= week_ago,
                    Shipment.deleted_at.is_(None)  # Исключаем удаленные
                )
            )
            .order_by(desc(Shipment.updated_at))
            .limit(limit // 5)
        )

        status_result = await db.execute(status_changed_query)
        status_changed_shipments = status_result.scalars().all()

        # 6. Получаем последние удаленные посылки
        deleted_shipments_query = (
            select(Shipment)
            .where(
                and_(
                    Shipment.deleted_at.isnot(None),
                    Shipment.deleted_at >= week_ago
                )
            )
            .order_by(desc(Shipment.deleted_at))
            .limit(limit // 5)
        )

        deleted_result = await db.execute(deleted_shipments_query)
        deleted_shipments = deleted_result.scalars().all()

        status_names = {
            ShipmentStatus.IS_TRANSIT: "В пути",
            ShipmentStatus.AT_OFFICE: "Прибыло в отделение",
            ShipmentStatus.READY_TO_PICKUP: "Готово к выдаче",
            ShipmentStatus.DELIVERED: "Доставлено",
            ShipmentStatus.CANCELED: "Отменено"
        }

        status_colors = {
            ShipmentStatus.IS_TRANSIT: "yellow",
            ShipmentStatus.AT_OFFICE: "orange",
            ShipmentStatus.READY_TO_PICKUP: "green",
            ShipmentStatus.DELIVERED: "green",
            ShipmentStatus.CANCELED: "red"
        }

        for shipment in status_changed_shipments:
            # Пропускаем уже добавленные доставленные посылки
            if shipment.status == ShipmentStatus.DELIVERED and shipment.delivered_at:
                continue

            status_name = status_names.get(shipment.status, f"Статус {shipment.status}")
            color = status_colors.get(shipment.status, "gray")

            events.append(EventResponse(
                id=f"status_{shipment.id}_{shipment.status}",
                type=EventType.SHIPMENT_STATUS_CHANGED,
                title=f"Статус изменен: {status_name}",
                description=f"Посылка {shipment.tracking_number} получила статус '{status_name}'",
                timestamp=shipment.updated_at,
                color=color,
                tracking_number=shipment.tracking_number
            ))

        # 7. Добавляем события удаления посылок
        for shipment in deleted_shipments:
            events.append(EventResponse(
                id=f"deleted_{shipment.id}",
                type=EventType.SHIPMENT_DELETED,
                title="Посылка удалена",
                description=f"Посылка {shipment.tracking_number} была удалена",
                timestamp=shipment.deleted_at,
                color="red",
                tracking_number=shipment.tracking_number
            ))

        # Сортируем все события по времени (новые сверху) и ограничиваем количество
        events.sort(key=lambda x: x.timestamp, reverse=True)
        return events[:limit]

    async def get_user_recent_events(self, db: AsyncSession, user_id: int, limit: int = 10) -> List[EventResponse]:
        """
        Получает последние события, связанные с конкретным пользователем.

        Args:
            db: Сессия базы данных
            user_id: ID пользователя
            limit: Максимальное количество событий

        Returns:
            Список последних событий пользователя
        """
        from app.models.postal import PostOffice

        events = []

        # 1. Получаем последние доставленные посылки пользователя за последние 30 дней
        month_ago = datetime.now() - timedelta(days=30)
        delivered_shipments_query = (
            select(Shipment)
            .where(
                and_(
                    or_(Shipment.sender_id == user_id, Shipment.recipient_id == user_id),
                    Shipment.delivered_at.isnot(None),
                    Shipment.delivered_at >= month_ago,
                    Shipment.deleted_at.is_(None)  # Исключаем удаленные
                )
            )
            .order_by(desc(Shipment.delivered_at))
            .limit(limit // 3)
        )

        delivered_result = await db.execute(delivered_shipments_query)
        delivered_shipments = delivered_result.scalars().all()

        for shipment in delivered_shipments:
            await db.refresh(shipment, ['receiver_office'])
            event_type = "Посылка доставлена"
            if shipment.recipient_id == user_id:
                event_type = "Получена посылка"
            elif shipment.sender_id == user_id:
                event_type = "Отправленная посылка доставлена"

            events.append(EventResponse(
                id=f"delivered_{shipment.id}",
                type=EventType.SHIPMENT_DELIVERED,
                title=event_type,
                description=f"Посылка {shipment.tracking_number} доставлена в отделение {shipment.receiver_office.name if shipment.receiver_office else 'неизвестное'}",
                timestamp=shipment.delivered_at,
                color="green",
                tracking_number=shipment.tracking_number
            ))

        # 2. Получаем последние созданные посылки пользователя
        created_shipments_query = (
            select(Shipment)
            .where(
                and_(
                    Shipment.sender_id == user_id,  # Только отправленные пользователем
                    Shipment.deleted_at.is_(None)  # Исключаем удаленные
                )
            )
            .order_by(desc(Shipment.created_at))
            .limit(limit // 3)
        )

        created_result = await db.execute(created_shipments_query)
        created_shipments = created_result.scalars().all()

        for shipment in created_shipments:
            events.append(EventResponse(
                id=f"created_{shipment.id}",
                type=EventType.SHIPMENT_CREATED,
                title="Посылка зарегистрирована",
                description=f"Зарегистрирована новая посылка {shipment.tracking_number}",
                timestamp=shipment.created_at,
                color="blue",
                tracking_number=shipment.tracking_number
            ))

        # 3. Получаем изменения статуса посылок пользователя (кроме REGISTERED)
        status_changed_query = (
            select(Shipment)
            .where(
                and_(
                    or_(Shipment.sender_id == user_id, Shipment.recipient_id == user_id),
                    Shipment.status != ShipmentStatus.REGISTERED,
                    Shipment.updated_at >= month_ago,
                    Shipment.deleted_at.is_(None)  # Исключаем удаленные
                )
            )
            .order_by(desc(Shipment.updated_at))
            .limit(limit // 3)
        )

        status_result = await db.execute(status_changed_query)
        status_changed_shipments = status_result.scalars().all()

        status_names = {
            ShipmentStatus.IS_TRANSIT: "В пути",
            ShipmentStatus.AT_OFFICE: "Прибыло в отделение",
            ShipmentStatus.READY_TO_PICKUP: "Готово к выдаче",
            ShipmentStatus.DELIVERED: "Доставлено",
            ShipmentStatus.CANCELED: "Отменено"
        }

        status_colors = {
            ShipmentStatus.IS_TRANSIT: "yellow",
            ShipmentStatus.AT_OFFICE: "orange",
            ShipmentStatus.READY_TO_PICKUP: "green",
            ShipmentStatus.DELIVERED: "green",
            ShipmentStatus.CANCELED: "red"
        }

        for shipment in status_changed_shipments:
            # Пропускаем уже добавленные доставленные посылки
            if shipment.status == ShipmentStatus.DELIVERED and shipment.delivered_at:
                continue

            status_name = status_names.get(shipment.status, f"Статус {shipment.status}")
            color = status_colors.get(shipment.status, "gray")

            event_title = f"Статус изменен: {status_name}"
            if shipment.recipient_id == user_id:
                event_title = f"Ваша посылка: {status_name}"

            events.append(EventResponse(
                id=f"status_{shipment.id}_{shipment.status}",
                type=EventType.SHIPMENT_STATUS_CHANGED,
                title=event_title,
                description=f"Посылка {shipment.tracking_number} получила статус '{status_name}'",
                timestamp=shipment.updated_at,
                color=color,
                tracking_number=shipment.tracking_number
            ))

        # Сортируем все события по времени (новые сверху) и ограничиваем количество
        events.sort(key=lambda x: x.timestamp, reverse=True)
        return events[:limit]

# Экземпляр CRUD класса для удобного импорта
events = CRUDEvents()
