from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date

from .user import UserResponse

# Базовая схема для создания посылки
class ShipmentBase(BaseModel):
    # При создании указываются ID связанных объектов
    sender_id: int = Field(..., description="ID пользователя-отправителя")
    recipient_id: int = Field(..., description="ID пользователя-получателя")
    
    # ID отделений (origin/destination)
    origin_office_id: int = Field(..., description="ID почтового отделения отправки")
    destination_office_id: int = Field(..., description="ID почтового отделения назначения")
    
    # Вес в килограммах (как в ORM-модели)
    weight_kg: float = Field(..., gt=0.0, description="Вес посылки в килограммах")

    # Описание
    description: Optional[str] = Field(None, max_length=255, description="Краткое описание содержимого")

    # Дата предполагаемой доставки
    estimated_delivery_date: Optional[date] = Field(None, description="Дата предполагаемой доставки")

# Схема для создания
class ShipmentCreate(ShipmentBase):
    pass
    
# Схема для обновления
class ShipmentUpdate(BaseModel):
    # Обновлять можно вес, описание и статус (для сотрудников/админов)
    status: Optional[int] = Field(None, description="Новый статус посылки (числовое значение)")
    weight_kg: Optional[float] = Field(None, gt=0.0, description="Обновленный вес в килограммах")
    description: Optional[str] = Field(None, max_length=255, description="Обновленное описание")
    
# Схема для ответа API (самая полная)
class ShipmentResponse(ShipmentBase):
    id: int = Field(..., description="Уникальный ID посылки")
    tracking_number: str = Field(..., description="Уникальный трек-номер посылки")
    status: int = Field(..., description="Текущий статус посылки (числовое значение)")

    # Поля времени
    estimated_delivery_date: Optional[date] = Field(None, description="Дата предполагаемой доставки")
    delivered_at: Optional[datetime] = Field(None, description="Дата фактической доставки")

    # Связанные объекты пользователей (для сериализации)
    sender: Optional[UserResponse] = Field(None, description="Данные отправителя")
    recipient: Optional[UserResponse] = Field(None, description="Данные получателя")

    class Config:
        from_attributes = True

# Простая схема для ответа при удалении (без связанных объектов)
class ShipmentDeleteResponse(BaseModel):
    id: int = Field(..., description="Уникальный ID удаленной посылки")
    tracking_number: str = Field(..., description="Уникальный трек-номер удаленной посылки")
    message: str = Field("Посылка успешно удалена", description="Сообщение об успешном удалении")