# --- STAGE 1: Build (для установки зависимостей) ---
FROM python:3.11-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Устанавливаем инструменты для сборки (только в builder)
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        gcc \
        libpq-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Обновим pip/setuptools/wheel
RUN python -m pip install --upgrade pip setuptools wheel

# Устанавливаем пакеты в префикс /install
RUN pip install --no-cache-dir --prefix=/install \
    fastapi \
    "uvicorn[standard]" \
    python-dotenv \
    pydantic-settings \
    asyncpg \
    psycopg2-binary \
    SQLAlchemy

# --- STAGE 2: Final (runtime) ---
FROM python:3.11-slim

# Устанавливаем критически важные переменные окружения
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    # Добавляем исполняемые файлы (скрипты, типа 'uvicorn') в PATH
    PATH="/install/bin:${PATH}" \
    # !!! КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Добавляем путь к модулям в PYTHONPATH !!!
    # Это позволяет Python найти папки пакетов (uvicorn, fastapi и т.д.)
    PYTHONPATH="/install/lib/python3.11/site-packages:${PYTHONPATH}"

# Устанавливаем минимальные runtime зависимости (libpq client)
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        libpq5 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Копируем установленные в builder пакеты
COPY --from=builder /install /install

# Копируем код приложения
COPY ./app /app/app

EXPOSE 8000

# Команда запуска (используется из docker-compose, но оставим здесь для полноты)
# CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]