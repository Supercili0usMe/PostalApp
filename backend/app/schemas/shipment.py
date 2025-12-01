from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

# Базовая схема для создания отправления
class ShipmentBase(BaseModel):
    # При создании указываются ID связанных объектов
    sender_id: int = Field(..., description="ID пользователя-отправителя")
    recipient_id: int = Field(..., description="ID пользователя-получателя")
    
    # ID отделений (origin/destination)
    origin_office_id: int = Field(..., description="ID почтового отделения отправления")
    destination_office_id: int = Field(..., description="ID почтового отделения назначения")
    
    # Вес в килограммах (как в ORM-модели)
    weight_kg: float = Field(..., gt=0.0, description="Вес отправления в килограммах")
    
    # Описание
    description: Optional[str] = Field(None, max_length=255, description="Краткое описание содержимого")

# Схема для создания
class ShipmentCreate(ShipmentBase):
    pass
    
# Схема для обновления
class ShipmentUpdate(BaseModel):
    # Обновлять можно вес, описание и статус (для сотрудников/админов)
    status: Optional[int] = Field(None, description="Новый статус отправления (числовое значение)")
    weight_kg: Optional[float] = Field(None, gt=0.0, description="Обновленный вес в килограммах")
    description: Optional[str] = Field(None, max_length=255, description="Обновленное описание")
    
# Схема для ответа API (самая полная)
class ShipmentResponse(ShipmentBase):
    id: int = Field(..., description="Уникальный ID отправления")
    tracking_number: str = Field(..., description="Уникальный трек-номер отправления")
    status: int = Field(..., description="Текущий статус отправления (числовое значение)")
    
    # Поля времени
    estimated_delivery_date: Optional[datetime] = Field(None, description="Дата предполагаемой доставки")
    delivered_at: Optional[datetime] = Field(None, description="Дата фактической доставки")

    class Config:
        from_attributes = True