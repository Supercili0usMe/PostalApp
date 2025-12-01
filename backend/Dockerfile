# --- STAGE 1: Build (для установки зависимостей) ---
FROM python:3.11-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        gcc \
        libpq-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

RUN python -m pip install --upgrade pip setuptools wheel

# Устанавливаем пакеты (включая alembic)
RUN pip install --no-cache-dir --prefix=/install \
    fastapi \
    "uvicorn[standard]" \
    python-dotenv \
    pydantic-settings \
    asyncpg \
    psycopg2-binary \
    SQLAlchemy \
    alembic

# --- STAGE 2: Final (runtime) ---
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/install/bin:${PATH}" \
    PYTHONPATH="/install/lib/python3.11/site-packages:${PYTHONPATH}"

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        libpq5 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=builder /install /install

# --- ИСПРАВЛЕНИЕ ЗДЕСЬ ---
# 1. Копируем конфиг alembic в корень рабочей директории /app
COPY ./alembic.ini /app/alembic.ini

# 2. Копируем папку с миграциями
COPY ./alembic /app/alembic

# 3. Копируем код приложения
COPY ./app /app/app
# -------------------------

EXPOSE 8000