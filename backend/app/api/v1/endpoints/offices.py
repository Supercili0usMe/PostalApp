from typing import List

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_superuser
from app.crud.crud_postal import post_office as crud_post_office
from app.schemas.post_office import PostOfficeCreate, PostOfficeUpdate, PostOfficeResponse

router = APIRouter()

# ----------------------------------------------------------------------
# GET (Чтение) - Доступен ВСЕМ (Public)
# ----------------------------------------------------------------------

@router.get("/", response_model=List[PostOfficeResponse], summary="Получить список всех почтовых отделений")
async def read_offices(
    db: AsyncSession = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=1000)
):
    """
    Получает список всех почтовых отделений с поддержкой пагинации.
    Доступно без авторизации.
    """
    offices = await crud_post_office.get_multi(db, skip=skip, limit=limit)
    return offices

@router.get("/{office_id}", response_model=PostOfficeResponse, summary="Получить отделение по ID")
async def read_office_by_id(
    office_id: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Получает информацию об одном почтовом отделении по его уникальному ID.
    Доступно без авторизации.
    """
    office = await crud_post_office.get(db, id=office_id)
    if not office:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Почтовое отделение не найдено"
        )
    return office

# ----------------------------------------------------------------------
# POST (Создание) - Требуется Администратор (Depends(get_current_superuser))
# ----------------------------------------------------------------------

@router.post("/", response_model=PostOfficeResponse, status_code=status.HTTP_201_CREATED, summary="Создать новое почтовое отделение (Требуется: Администратор)")
async def create_office(
    *,
    db: AsyncSession = Depends(get_db),
    office_in: PostOfficeCreate,
    # Применение зависимости для проверки прав администратора
    current_admin_user=Depends(get_current_superuser) 
):
    """
    Создает новое почтовое отделение. Требуется авторизация администратора/суперпользователя.
    """
    office = await crud_post_office.create(db, obj_in=office_in)
    return office

# ----------------------------------------------------------------------
# PUT (Обновление) - Требуется Администратор (Depends(get_current_superuser))
# ----------------------------------------------------------------------

@router.put("/{office_id}", response_model=PostOfficeResponse, summary="Обновить существующее отделение (Требуется: Администратор)")
async def update_office(
    *,
    db: AsyncSession = Depends(get_db),
    office_id: int,
    office_in: PostOfficeUpdate,
    # Применение зависимости для проверки прав администратора
    current_admin_user=Depends(get_current_superuser)
):
    """
    Обновляет данные существующего почтового отделения по ID. Требуется авторизация администратора/суперпользователя.
    """
    office = await crud_post_office.get(db, id=office_id)
    if not office:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Почтовое отделение не найдено"
        )
    
    # Обновление объекта в БД
    updated_office = await crud_post_office.update(db, db_obj=office, obj_in=office_in)
    return updated_office

# ----------------------------------------------------------------------
# DELETE (Удаление) - Требуется Администратор (Depends(get_current_superuser))
# ----------------------------------------------------------------------

@router.delete("/{office_id}", response_model=PostOfficeResponse, summary="Удалить отделение (Требуется: Администратор)")
async def delete_office(
    *,
    db: AsyncSession = Depends(get_db),
    office_id: int,
    # Применение зависимости для проверки прав администратора
    current_admin_user=Depends(get_current_superuser)
):
    """
    Удаляет почтовое отделение по ID. Требуется авторизация администратора/суперпользователя.
    """
    office = await crud_post_office.get(db, id=office_id)
    if not office:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Почтовое отделение не найдено"
        )
        
    removed_office = await crud_post_office.remove(db, id=office_id)
    
    return removed_office

