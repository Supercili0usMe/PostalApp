from pydantic_settings import BaseSettings
from pydantic import Field
from typing import Any

class Settings(BaseSettings):
    """
    Класс настроек, который считывает переменные окружения.
    Pydantic гарантирует, что поля получат значения (из ENV или дефолтные).
    """
    
    # --- Общие настройки ---
    PROJECT_NAME: str = "Postal Service API"
    SECRET_KEY: str = Field("super_secret_jwt_key_change_me", env="SECRET_KEY")
    API_V1_STR: str = "/api/v1"
    
    # --- Настройки БД ---
    # Все поля БД явно определены с дефолтными значениями
    POSTGRES_USER: str = Field("postgres", env="POSTGRES_USER")
    POSTGRES_PASSWORD: str = Field("secret_password", env="POSTGRES_PASSWORD")
    POSTGRES_SERVER: str = Field("db", env="POSTGRES_SERVER")
    POSTGRES_PORT: str = Field("5432", env="POSTGRES_PORT")
    POSTGRES_DB: str = Field("postal_db", env="POSTGRES_DB")

    # --- Настройки JWT ---
    # Время жизни токена в минутах (стандартно 30 минут)
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(30, description="Время жизни JWT токена (минуты)")

    # --- Настройки CORS ---
    BACKEND_CORS_ORIGINS: str = Field("http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173", env="BACKEND_CORS_ORIGINS")

    @property
    def CORS_ORIGINS(self) -> list[str]:
        """Парсит строку CORS_ORIGINS в список URL."""
        origins = self.BACKEND_CORS_ORIGINS.strip("[]").replace(" ", "").split(",")
        return [origin.strip('"\'') for origin in origins]

    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        """Собирает полный асинхронный URL для подключения к базе данных."""
        # URL-схема: postgresql+asyncpg://user:password@host:port/dbname
        return (
            f"postgresql+asyncpg://{self.POSTGRES_USER}:"
            f"{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:"
            f"{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        )

settings = Settings()