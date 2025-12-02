from pydantic import BaseModel, Field
from typing import Optional

# Базовая схема
class PostOfficeBase(BaseModel):
    # Соответствует полю 'name' в ORM-модели (используется как индекс или название)
    name: str = Field(..., max_length=100, description="Название или индекс отделения")
    city: str = Field(..., max_length=50, description="Город, где находится отделение")
    address: str = Field(..., description="Полный адрес отделения")
    latitude: Optional[float] = Field(None, ge=-90.0, le=90.0, description="Широта (геокоординаты)")
    longitude: Optional[float] = Field(None, ge=-180.0, le=180.0, description="Долгота (геокоординаты)")

# Схема для создания
class PostOfficeCreate(PostOfficeBase):
    pass

# Схема для обновления
class PostOfficeUpdate(PostOfficeBase):
    name: Optional[str] = None
    city: Optional[str] = None
    address: Optional[str] = None

# Схема для ответа API
class PostOfficeResponse(PostOfficeBase):
    id: int = Field(..., description="Уникальный ID отделения")

    class Config:
        from_attributes = True