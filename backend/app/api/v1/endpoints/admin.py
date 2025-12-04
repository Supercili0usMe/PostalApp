from typing import List

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_superuser
from app.crud.crud_stats import stats as crud_stats
from app.crud.crud_user import user as crud_user
from app.crud.crud_events import events as crud_events
from app.schemas.stats import StatsResponse
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.schemas.events import EventResponse
from app.models.user import User

router = APIRouter()

# ----------------------------------------------------------------------
# GET /admin/stats - Получение статистики системы
# ----------------------------------------------------------------------

@router.get("/stats", response_model=StatsResponse, summary="Получить статистику системы (Требуется: Администратор)")
async def get_system_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_superuser)
):
    """
    Получает полную статистику системы для дашборда администратора.

    **Требуется роль администратора (role = 2).**

    Возвращает:
    - Количество созданных/изменённых посылок за сегодня
    - Количество активных посылок
    - Количество посылок в пути
    - Количество посылок, ожидающих выдачи
    - Количество отменённых посылок
    - Количество пользователей
    - Количество отделений
    - Количество доставленных посылок за сегодня
    """
    stats_data = await crud_stats.get_system_stats(db)
    return StatsResponse(**stats_data)

# ----------------------------------------------------------------------
# GET /admin/events - Получение последних событий системы
# ----------------------------------------------------------------------

@router.get("/events", response_model=list[EventResponse], summary="Получить последние события системы (Требуется: Администратор)")
async def get_recent_events(
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_superuser)
):
    """
    Получает последние события системы для раздела "Последние события".

    **Требуется роль администратора (role = 2).**

    Возвращает список последних событий:
    - Доставленные посылки
    - Зарегистрированные посылки
    - Новые пользователи
    """
    recent_events = await crud_events.get_recent_events(db, limit=limit)
    return recent_events

# ----------------------------------------------------------------------
# CRUD операции для пользователей (только для администраторов)
# ----------------------------------------------------------------------

@router.post("/users", response_model=UserResponse, summary="Создать пользователя (Требуется: Администратор)")
async def create_user(
    user_in: UserCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_superuser)
):
    """
    Создает нового пользователя в системе.

    **Требуется роль администратора (role = 2).**

    Пользователь может быть создан с любой ролью (клиент, сотрудник, администратор).
    """
    # Проверяем, не существует ли уже пользователь с таким email
    existing_user = await crud_user.get_by_email(db, email=user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Пользователь с таким email уже существует"
        )

    user = await crud_user.create(db, obj_in=user_in)
    return user

@router.put("/users/{user_id}", response_model=UserResponse, summary="Обновить пользователя (Требуется: Администратор)")
async def update_user(
    user_id: int,
    user_in: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_superuser)
):
    """
    Обновляет данные пользователя по его ID.

    **Требуется роль администратора (role = 2).**

    Можно обновить: email, полное имя, пароль, статус активности, суперюзер статус, роль.
    """
    user = await crud_user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Пользователь не найден"
        )

    # Если обновляется email, проверяем уникальность
    if user_in.email and user_in.email != user.email:
        existing_user = await crud_user.get_by_email(db, email=user_in.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Пользователь с таким email уже существует"
            )

    user = await crud_user.update(db, db_obj=user, obj_in=user_in)
    return user

@router.delete("/users/{user_id}", summary="Удалить пользователя (Требуется: Администратор)")
async def delete_user(
    user_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_superuser)
):
    """
    Удаляет пользователя по его ID.

    **Требуется роль администратора (role = 2).**

    Внимание: Удаление пользователя может привести к потере связанных данных.
    """
    user = await crud_user.get(db, id=user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Пользователь не найден"
        )

    # Предотвращаем удаление самого себя
    if user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Нельзя удалить самого себя"
        )

    await crud_user.remove(db, id=user_id)
    return {"message": "Пользователь успешно удален"}

@router.get("/users", response_model=List[UserResponse], summary="Получить список всех пользователей (Требуется: Администратор)")
async def get_all_users(
    db: AsyncSession = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=1000),
    current_user: User = Depends(get_current_superuser)
):
    """
    Получает полный список всех пользователей с пагинацией.

    **Требуется роль администратора (role = 2).**
    """
    users = await crud_user.get_multi(db, skip=skip, limit=limit)
    return users
