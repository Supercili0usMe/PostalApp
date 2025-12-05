from fastapi import APIRouter

from app.api.v1.endpoints import auth_router, users_router, offices_router, shipments_router, admin_router, dashboard_router

api_router = APIRouter()

# --- Роутер Аутентификации ---
api_router.include_router(auth_router, prefix="/auth", tags=["auth"])

# --- Роутеры CRUD (будут добавлены далее) ---
api_router.include_router(users_router, prefix="/users", tags=["users"])
api_router.include_router(offices_router, prefix="/offices", tags=["offices"])
api_router.include_router(shipments_router, prefix="/shipments", tags=["shipments"])
api_router.include_router(dashboard_router, prefix="/dashboard", tags=["dashboard"])

# --- Роутеры Администратора ---
api_router.include_router(admin_router, prefix="/admin", tags=["admin"])