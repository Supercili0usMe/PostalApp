# Используем официальный образ Node.js
FROM node:18-alpine

# Устанавливаем рабочую директорию
WORKDIR /app

# 1. Копируем файлы с зависимостями.
COPY package*.json ./

# 2. Устанавливаем зависимости
# Этот шаг кэшируется, если package.json не изменился.
RUN npm install

# 3. Копируем весь остальной код приложения, включая vite.config.js и папку src/
COPY . .

# Порт, который использует dev-сервер Vite
EXPOSE 3000

# Команда запуска берется из docker-compose.yaml (command: npm run dev)