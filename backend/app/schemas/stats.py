from pydantic import BaseModel, Field
from typing import Optional

class StatsResponse(BaseModel):
    """
    Схема для ответа со статистикой системы.
    Содержит все необходимые метрики для дашборда администратора.
    """

    # Все посылки
    total_shipments: int = Field(..., description="Общее количество всех посылок")

    # Активные посылки
    active_shipments: int = Field(..., description="Количество активных посылок (без статуса 'Отменено' и 'Доставлено')")

    # Статистика по статусам
    in_transit_shipments: int = Field(..., description="Количество посылок в пути")
    ready_for_pickup_shipments: int = Field(..., description="Количество посылок, ожидающих выдачи")
    canceled_shipments: int = Field(..., description="Количество отменённых посылок")

    # Статистика пользователей и отделений
    total_users: int = Field(..., description="Общее количество пользователей")
    total_offices: int = Field(..., description="Общее количество отделений")

    # Доставлено
    delivered: int = Field(..., description="Количество доставленных посылок (статус 'Доставлено')")

    class Config:
        from_attributes = True

class UserStatsResponse(BaseModel):
    """
    Схема для ответа со статистикой пользователя.
    Содержит метрики посылок конкретного пользователя.
    """

    # Активные посылки пользователя
    active_shipments: int = Field(..., description="Количество активных посылок пользователя (без статуса 'Отменено' и 'Доставлено')")

    # Статистика по статусам
    in_transit_shipments: int = Field(..., description="Количество посылок пользователя в пути")
    ready_for_pickup_shipments: int = Field(..., description="Количество посылок пользователя, ожидающих выдачи")
    canceled_shipments: int = Field(..., description="Количество отменённых посылок пользователя")

    class Config:
        from_attributes = True