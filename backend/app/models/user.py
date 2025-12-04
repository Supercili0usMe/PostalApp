from sqlalchemy import Boolean, String, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime
from typing import TYPE_CHECKING, List

from app.db.base import Base

# Предотвращение циклических импортов для типизации
if TYPE_CHECKING:
    # Добавлено для типизации Shipment
    from .postal import Shipment 

class User(Base):
    """
    Модель пользователя.

    Роли:
    - 0: Клиент
    - 1: Сотрудник почтового отделения
    - 2: Администратор
    """
    __tablename__: str = "users"

    full_name: Mapped[str | None] = mapped_column(String(100), index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_superuser: Mapped[bool] = mapped_column(Boolean, default=True)

    # Роль пользователя (0 - Client, 1 - Staff, 2 - Admin)
    role: Mapped[int] = mapped_column(default=0)

    # Дата создания пользователя
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # Связь с посылками, которые отправил пользователь
    # ИСПРАВЛЕНО: Явно указано условие объединения по sender_id
    shipments: Mapped[List["Shipment"]] = relationship(
        primaryjoin="User.id == Shipment.sender_id",
        back_populates="sender"
    )

    # ДОБАВЛЕНО: Связь с посылками, которые должен получить пользователь
    # Явно указано условие объединения по recipient_id
    received_shipments: Mapped[List["Shipment"]] = relationship(
        primaryjoin="User.id == Shipment.recipient_id",
        back_populates="recipient"
    )