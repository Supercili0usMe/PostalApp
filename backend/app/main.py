from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.db.session import create_db_and_tables
from app.api.v1.api import api_router

# ----------------------------------------------------------------------
# Асинхронный контекстный менеджер для startup/shutdown событий
# ----------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Функция, которая запускается при старте приложения (startup)
    и выполняется при его остановке (shutdown).
    """
    print("Приложение запущено. Инициализация базы данных...")

    # Опционально: создаем таблицы, если они еще не существуют.
    # В продакшене чаще используется Alembic, но для разработки это удобно.
    # В нашем случае таблицы уже созданы Alembic, но оставим для надежности.
    # await create_db_and_tables() 
    yield
    
    print("Приложение остановлено. Завершение работы...")

# ----------------------------------------------------------------------
# Инициализация FastAPI
# ----------------------------------------------------------------------

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# ----------------------------------------------------------------------
# Настройка CORS (Cross-Origin Resource Sharing)
# ----------------------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------------------------------------------------
# Подключение Роутеров
# ----------------------------------------------------------------------

app.include_router(api_router, prefix=settings.API_V1_STR)

# ----------------------------------------------------------------------
# Дополнительный роут для проверки здоровья
# ----------------------------------------------------------------------

@app.get("/")
async def root():
    return {"message": "Postal Service API is running!", "version": "1.0"}