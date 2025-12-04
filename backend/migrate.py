#!/usr/bin/env python3
"""
Скрипт для применения миграций базы данных
"""
import asyncio
import sys
from pathlib import Path

# Добавляем корневую директорию в путь
sys.path.insert(0, str(Path(__file__).parent))

from alembic import command
from alembic.config import Config

def run_migrations():
    """Применяет все ожидающие миграции"""
    try:
        # Создаем конфигурацию alembic
        alembic_cfg = Config("alembic.ini")

        # Применяем все миграции до последней
        command.upgrade(alembic_cfg, "head")

        print("✅ Миграции успешно применены!")

    except Exception as e:
        print(f"❌ Ошибка при применении миграций: {e}")
        return False

    return True

if __name__ == "__main__":
    success = run_migrations()
    sys.exit(0 if success else 1)
