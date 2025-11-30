from typing import List, Union
from pydantic import AnyHttpUrl, PostgresDsn, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Настройки будут загружаться из переменных окружения (Docker Compose)
class Settings(BaseSettings):
    # Конфигурация Pydantic для чтения .env и чувствительности к регистру
    model_config = SettingsConfigDict(
        case_sensitive=True,
        env_file=".env",
        env_file_encoding="utf-8"
    )

    # --- Базовые настройки API ---
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Почтовый сервис API"

    # --- Безопасность (JWT) ---
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8
    ALGORITHM: str = "HS256"

    # --- CORS (Cross-Origin Resource Sharing) ---
    BACKEND_CORS_ORIGINS: List[AnyHttpUrl] = []

    # Валидатор для корректного парсинга списка URL'ов из строки 
    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> Union[List[str], str]:
        if isinstance(v, str) and not v.startswith("["):
            # Преобразуем строку "url1, url2" в список
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, (list, str)):
            return v
        raise ValueError("Некорректный формат BACKEND_CORS_ORIGINS")

    # --- Настройки Базы Данных ---
    POSTGRES_SERVER: str
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str

    # Результирующая строка подключения, которую будет использовать SQLAlchemy
    SQLALCHEMY_DATABASE_URI: PostgresDsn | None = None

    # Валидатор, который собирает URI, если он не задан напрямую
    @field_validator("SQLALCHEMY_DATABASE_URI", mode="before")
    @classmethod
    def assemble_db_connection(cls, v: str | None, info) -> str:
        if isinstance(v, str):
            return v
        
        # Собираем URI из переменных окружения
        values = info.data
        return str(PostgresDsn.build(
            scheme="postgresql+asyncpg", # Выбираем асинхронный драйвер
            username=values.get("POSTGRES_USER"),
            password=values.get("POSTGRES_PASSWORD"),
            host=values.get("POSTGRES_SERVER"), # Должен быть 'db' в контексте Docker
            path=f"/{values.get('POSTGRES_DB') or ''}",
        ))

# Экземпляр настроек, который будет использоваться во всем приложении
settings = Settings()