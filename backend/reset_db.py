#!/usr/bin/env python3
"""
Скрипт для полной очистки базы данных.
Удаляет все таблицы, индексы и данные.
"""
import asyncio
import sys
from pathlib import Path

# Добавляем корневую директорию в путь
sys.path.insert(0, str(Path(__file__).parent))

from sqlalchemy import text
from app.db.session import engine
from app.core.config import settings

async def reset_database():
    """
    Полностью очищает базу данных, удаляя все таблицы и данные.
    """
    try:
        print("🗑️  Начинаем полную очистку базы данных...")

        async with engine.begin() as conn:
            # Отключаемся от всех активных соединений
            await conn.execute(text("SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid();"))

            # Получаем список всех таблиц
            result = await conn.execute(text("""
                SELECT tablename
                FROM pg_tables
                WHERE schemaname = 'public'
                ORDER BY tablename;
            """))

            tables = result.fetchall()

            if tables:
                print(f"📋 Найдено {len(tables)} таблиц для удаления:")

                # Отключаем foreign key constraints
                await conn.execute(text("SET CONSTRAINTS ALL DEFERRED;"))

                # Удаляем все таблицы
                for table in tables:
                    table_name = table[0]
                    print(f"  🗑️  Удаляем таблицу: {table_name}")
                    await conn.execute(text(f'DROP TABLE IF EXISTS "{table_name}" CASCADE;'))

                print("✅ Все таблицы успешно удалены!")
            else:
                print("ℹ️  База данных уже пуста.")

            # Также удаляем все последовательности (sequences)
            result = await conn.execute(text("""
                SELECT sequencename
                FROM pg_sequences
                WHERE schemaname = 'public'
                ORDER BY sequencename;
            """))

            sequences = result.fetchall()

            if sequences:
                print(f"📋 Найдено {len(sequences)} последовательностей для удаления:")
                for seq in sequences:
                    seq_name = seq[0]
                    print(f"  🗑️  Удаляем последовательность: {seq_name}")
                    await conn.execute(text(f'DROP SEQUENCE IF EXISTS "{seq_name}" CASCADE;'))

                print("✅ Все последовательности успешно удалены!")

            # Также удаляем все типы (custom types)
            result = await conn.execute(text("""
                SELECT typname
                FROM pg_type
                WHERE typtype = 'e' AND typnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
                ORDER BY typname;
            """))

            types = result.fetchall()

            if types:
                print(f"📋 Найдено {len(types)} пользовательских типов для удаления:")
                for typ in types:
                    typ_name = typ[0]
                    print(f"  🗑️  Удаляем тип: {typ_name}")
                    await conn.execute(text(f'DROP TYPE IF EXISTS "{typ_name}" CASCADE;'))

                print("✅ Все пользовательские типы успешно удалены!")

        print("🎉 База данных полностью очищена!")
        print("💡 Теперь вы можете заново применить миграции командой: python migrate.py")

    except Exception as e:
        print(f"❌ Ошибка при очистке базы данных: {e}")
        return False

    return True

async def reset_with_alembic():
    """
    Альтернативный способ: откат всех миграций alembic до базового состояния.
    """
    try:
        print("🔄 Откатываем все миграции alembic...")

        from alembic import command
        from alembic.config import Config

        # Создаем конфигурацию alembic
        alembic_cfg = Config("alembic.ini")

        # Откатываем все миграции до базового состояния
        command.downgrade(alembic_cfg, "base")

        print("✅ Все миграции успешно отменены!")
        print("💡 Теперь вы можете заново применить миграции командой: python migrate.py")

        return True

    except Exception as e:
        print(f"❌ Ошибка при откате миграций: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--alembic":
        # Используем alembic для отката
        success = asyncio.run(reset_with_alembic())
    else:
        # Используем прямые SQL команды для полной очистки
        success = asyncio.run(reset_database())

    sys.exit(0 if success else 1)


