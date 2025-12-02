# -*- coding: utf-8 -*-
import asyncio
from logging.config import fileConfig
import os
import sys

from sqlalchemy import engine_from_config
from sqlalchemy import pool
from sqlalchemy.ext.asyncio import AsyncEngine

from alembic import context

# --- 1. Настройка Python Path для импорта проекта ---
sys.path.append(os.getcwd())
sys.path.append(os.path.join(os.getcwd(), "backend"))

# --- 2. Импорт конфигурации и моделей ---
try:
    from app.core.config import settings
    from app.db.base import Base
    from app import models
except ImportError as e:
    print(f"Ошибка импорта зависимостей проекта: {e}")
    print("Убедитесь, что вы запустили Alembic из корневой директории 'backend' или 'lab3'.")
    exit(1)

# --- 3. Конфигурация Alembic ---
config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata

def run_migrations_offline() -> None:
    """
    Run migrations in 'offline' mode.

    Считывает строку подключения, но не подключается к БД.
    Генерирует SQL-скрипты. Не используется для асинхронных БД.
    """
    url = settings.SQLALCHEMY_DATABASE_URI
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"}
    )

    with context.begin_transaction():
        context.run_migrations()

def do_run_migrations(connection) -> None:
    """
    Выполняет фактическую миграцию в рамках транзакции.
    """
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()

async def run_migrations_online() -> None:
    """
    Run migrations in 'online' mode (with database connection)
    """

    database_url = settings.SQLALCHEMY_DATABASE_URI

    connectable = AsyncEngine(
        engine_from_config(
            {"sqlalchemy.url": database_url},
            prefix="sqlalchemy.",
            poolclass=pool.NullPool,
            future=True
        )
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)
    
    await connectable.dispose()

if context.is_offline_mode():
    run_migrations_offline()
else:
    asyncio.run(run_migrations_online())