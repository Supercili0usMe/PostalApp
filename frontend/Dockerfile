# 1. Радикальное решение: Переходим на стабильный Debian Slim.
# Это устраняет проблемы с нативными пакетами (esbuild),
# которые некорректно работают в musl-среде Alpine.
FROM node:20-slim

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем файлы проекта (package.json и package-lock.json)
# Это позволяет Docker использовать кеш слоев для зависимостей.
COPY package*.json ./

# 2. Устанавливаем зависимости.
# Используем 'npm install' для обеспечения максимальной совместимости
# с текущим состоянием ваших package.json и package-lock.json.
RUN npm install

# Копируем весь остальной код приложения
COPY . .

# Аргумент для определения режима запуска
ARG NODE_ENV=production

# Собираем приложение для production если NODE_ENV=production
RUN if [ "$NODE_ENV" = "production" ]; then npm run build; fi

# Команда по умолчанию зависит от NODE_ENV
CMD if [ "$NODE_ENV" = "production" ]; then npm run preview; else npm run dev; fi