from datetime import datetime, date
from sqlalchemy import String, Integer, Float, ForeignKey, DateTime, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING, List

from app.db.base import Base

# Предотвращение циклических импортов для типизации
if TYPE_CHECKING:
    from .user import User

class ShipmentStatus:
    REGISTERED = 0          # Зарегистрировано
    IS_TRANSIT = 1          # В пути
    AT_OFFICE = 2           # Прибыло в отделение
    READY_TO_PICKUP = 3     # Готово к выдаче
    DELIVERED = 4           # Доставлено
    CANCELED = 5            # Отменено

# ====================================================================
# 1. PostOffice Model
# ====================================================================

class PostOffice(Base):
    """Модель почтового отделения."""
    __tablename__: str = "post_offices"

    name: Mapped[str] = mapped_column(String(100))
    address: Mapped[str] = mapped_column(Text)
    city: Mapped[str] = mapped_column(String(50), index=True)

    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)

    # Дата создания отделения
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    send_shipments: Mapped[List["Shipment"]] = relationship(
        back_populates="sender_office",
        foreign_keys="[Shipment.origin_office_id]"
    )

    received_shipments: Mapped[List["Shipment"]] = relationship(
        back_populates="receiver_office",
        foreign_keys="[Shipment.destination_office_id]"
    )

# ====================================================================
# 2. Shipment Model
# ====================================================================

class Shipment(Base):
    """Модель посылки"""
    __tablename__: str = "shipments"

    # --- Основная информация ---
    tracking_number: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    weight_kg: Mapped[float] = mapped_column(Float)

    # 1. Отправитель
    sender_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    sender: Mapped["User"] = relationship(
        back_populates="shipments", # Изменено, чтобы не конфликтовать с User.received_shipments
        foreign_keys=[sender_id]
    )

    # 1.5. Получатель (User) - НОВОЕ ПОЛЕ
    recipient_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    recipient: Mapped["User"] = relationship(
        back_populates="received_shipments",
        foreign_keys=[recipient_id]
    )

    # 2. Отделение отправки
    origin_office_id: Mapped[int] = mapped_column(ForeignKey("post_offices.id"))
    sender_office: Mapped["PostOffice"] = relationship(
        back_populates="send_shipments",
        foreign_keys=[origin_office_id]
    )

    # 3. Отделение назначения
    destination_office_id: Mapped[int] = mapped_column(ForeignKey("post_offices.id"))
    receiver_office: Mapped["PostOffice"] = relationship(
        back_populates="received_shipments",
        foreign_keys=[destination_office_id]
    )

    # Статус посылки
    status: Mapped[int] = mapped_column(Integer, default=ShipmentStatus.REGISTERED, index=True)

    # Дата предполагаемой доставки
    estimated_delivery_date: Mapped[date | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Дата фактической доставки
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Даты создания и обновления
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Soft delete поле
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Лог перемещений
    # tracking_log: Mapped[List["TrackingLog"]] = relationship(back_populates="shipment")