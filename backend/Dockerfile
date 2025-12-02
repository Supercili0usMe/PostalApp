# --- Stage 1: Build Stage (Сборка зависимостей) ---
FROM python:3.11-slim as builder

# Установка рабочей директории
WORKDIR /app

# 1. Устанавливаем системные пакеты для компиляции (gcc, build-essential)
# libpq-dev нужен для сборки драйверов базы данных (если они не binary)
RUN apt-get update && apt-get install -y \
    build-essential \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# 2. Копируем requirements.txt
COPY requirements.txt .

# 3. Устанавливаем зависимости
# Теперь gcc доступен, и pycryptodome успешно скомпилируется
RUN pip install --no-cache-dir -r requirements.txt

# --- Stage 2: Final Image (Финальный образ) ---
FROM python:3.11-slim

# Установка рабочей директории
WORKDIR /app

# 4. Устанавливаем runtime-библиотеки для PostgreSQL
# В финальном образе компилятор не нужен, но нужны библиотеки для работы драйверов
RUN apt-get update && apt-get install -y \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

# 5. Копируем установленные зависимости из builder
COPY --from=builder /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin

# 6. Копируем код приложения (пути относительно папки backend, так как context: ./backend)
COPY ./app /app/app
COPY ./alembic /app/alembic
COPY ./alembic.ini /app/alembic.ini

# Команда запуска
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]