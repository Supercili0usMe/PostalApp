# Используем один stage для простоты и избежания проблем с multi-stage
FROM python:3.11-slim

# Установка рабочей директории
WORKDIR /app

# Устанавливаем системные пакеты для компиляции и runtime
RUN apt-get update && apt-get install -y \
    build-essential \
    gcc \
    libpq-dev \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

# Копируем requirements.txt
COPY requirements.txt .

# Устанавливаем зависимости Python
RUN pip install --no-cache-dir -r requirements.txt

# Копируем код приложения
COPY ./app /app/app
COPY ./alembic /app/alembic
COPY ./alembic.ini /app/alembic.ini

# Команда запуска
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]