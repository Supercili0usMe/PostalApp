from sqlalchemy import Boolean, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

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

    # Связь с посылками, которые отправил пользователь
    shipments: Mapped[list["Shipment"]] = relationship(back_populates="sender")