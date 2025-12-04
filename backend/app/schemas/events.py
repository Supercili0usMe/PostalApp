from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class EventType:
    """Типы событий для системы."""
    SHIPMENT_CREATED = "shipment_created"
    SHIPMENT_STATUS_CHANGED = "shipment_status_changed"
    SHIPMENT_DELIVERED = "shipment_delivered"
    SHIPMENT_DELETED = "shipment_deleted"
    USER_REGISTERED = "user_registered"
    USER_UPDATED = "user_updated"

class EventResponse(BaseModel):
    """
    Схема для ответа с информацией о событии.
    """
    id: str = Field(..., description="Уникальный ID события")
    type: str = Field(..., description="Тип события")
    title: str = Field(..., description="Заголовок события")
    description: str = Field(..., description="Описание события")
    timestamp: datetime = Field(..., description="Время события")
    color: str = Field(..., description="Цвет для отображения события")
    tracking_number: Optional[str] = Field(None, description="Номер отслеживания (для посылок)")

    class Config:
        from_attributes = True
