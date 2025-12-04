from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles # НОВЫЙ ИМПОРТ
from starlette.responses import HTMLResponse
from starlette.requests import Request
from contextlib import asynccontextmanager
from pathlib import Path # НОВЫЙ ИМПОРТ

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
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------------------------------------------------
# Подключение Роутеров
# ----------------------------------------------------------------------

app.include_router(api_router, prefix=settings.API_V1_STR)

# ----------------------------------------------------------------------
# 4. Обслуживание фронтенда (React/Vite) - НОВЫЙ БЛОК
# ----------------------------------------------------------------------

# Определяем путь к каталогу сборки фронтенда (frontend/dist).
# Path(__file__).resolve().parent - это 'backend/app'.
# Мы поднимаемся на два уровня выше, чтобы попасть в корень проекта, затем идем в 'frontend/dist'.
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
FRONTEND_BUILD_DIR = PROJECT_ROOT / "frontend" / "dist"
API_PREFIX = settings.API_V1_STR # /api/v1

if FRONTEND_BUILD_DIR.is_dir():
    # Монтируем статические файлы (CSS, JS, изображения). 
    # Если путь не начинается с /api/v1, FastAPI ищет файл здесь.
    app.mount(
        "/", 
        StaticFiles(directory=FRONTEND_BUILD_DIR, html=True), 
        name="static"
    )
    
    # "Catch-all" маршрут для React-роутера (SPA Fallback).
    # Этот обработчик перехватывает все 404 ошибки, которые не являются API-запросами.
    @app.exception_handler(404)
    async def custom_404_handler(request: Request, exc: Exception):
        # Если запрос начинается с префикса API, возвращаем стандартный 404 (JSON).
        if request.url.path.startswith(API_PREFIX):
            return HTMLResponse(
                f"<h1>404 Not Found</h1><p>API endpoint '{request.url.path}' not found.</p>", 
                status_code=404
            )
        
        # Для всех остальных запросов (которые должны быть фронтендом), 
        # возвращаем index.html, чтобы React Router обработал маршрут.
        index_path = FRONTEND_BUILD_DIR / "index.html"
        if index_path.is_file():
            # Возвращаем index.html с кодом 200, чтобы браузер загрузил React.
            return HTMLResponse(content=index_path.read_text(encoding='utf-8'), status_code=200)
        
        # Если index.html не найден
        return HTMLResponse("<h1>500 Internal Error</h1><p>Frontend build folder is missing index.html.</p>", status_code=500)
else:
    # ----------------------------------------------------------------------
    # Дополнительный роут для проверки здоровья (Только если фронтенд не найден)
    # ----------------------------------------------------------------------
    @app.get("/")
    async def root():
        return {"message": "Postal Service API is running!", "version": "1.0", "status": "Frontend build folder not found!"}

# Удалили старый роут @app.get("/") так как он заменен логикой выше.