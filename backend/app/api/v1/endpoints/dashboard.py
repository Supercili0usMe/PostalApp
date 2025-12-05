from typing import List

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_active_user
from app.crud.crud_user_stats import user_stats as crud_user_stats
from app.crud.crud_events import events as crud_events
from app.schemas.events import EventResponse
from app.schemas.stats import UserStatsResponse
from app.models.user import User

router = APIRouter()

# ----------------------------------------------------------------------
# GET /dashboard/stats - Получение статистики пользователя
# ----------------------------------------------------------------------

@router.get("/stats", response_model=UserStatsResponse, summary="Получить статистику пользователя")
async def get_user_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает статистику посылок для текущего пользователя.

    Возвращает:
    - Количество активных посылок пользователя
    - Количество посылок в пути
    - Количество посылок, ожидающих выдачи
    - Количество отменённых посылок
    """
    stats_data = await crud_user_stats.get_user_stats(db, current_user.id)
    return UserStatsResponse(**stats_data)

# ----------------------------------------------------------------------
# GET /dashboard/events - Получение последних событий пользователя
# ----------------------------------------------------------------------

@router.get("/events", response_model=list[EventResponse], summary="Получить последние события пользователя")
async def get_user_recent_events(
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает последние события, связанные с текущим пользователем.

    Возвращает список последних событий:
    - Доставленные посылки пользователя
    - Зарегистрированные посылки
    - Изменения статуса посылок пользователя
    """
    recent_events = await crud_events.get_user_recent_events(db, current_user.id, limit=limit)
    return recent_events
