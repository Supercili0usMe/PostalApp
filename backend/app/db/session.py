from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.db.base import Base

# --- 1. Настройка Асинхронного Движка (Engine) ---
engine = create_async_engine(
    settings.SQLALCHEMY_DATABASE_URI,
    echo=True,
    pool_pre_ping=True
)

# --- 2. Создание Фабрики Асинхронных Сессий ---
AsyncSessionLocal = sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)

# --- 3. Вспомогательная функция для инициализации базы данных ---
async def create_db_and_tables():
    """Создает все таблицы, определённые в Base.metadata."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)