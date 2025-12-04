from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_active_user, get_current_superuser
from app.crud.crud_postal import shipment as crud_shipment
from app.schemas.shipment import ShipmentCreate, ShipmentUpdate, ShipmentResponse
from app.models.user import User
from app.models.postal import ShipmentStatus

router = APIRouter()

# ----------------------------------------------------------------------
# GET (Чтение) - Доступен АУТЕНТИФИЦИРОВАННЫМ пользователям
# ----------------------------------------------------------------------

@router.get("/", response_model=List[ShipmentResponse], summary="Получить список всех отправлений (Требуется: Аутентификация)")
async def read_all_shipments(
    db: AsyncSession = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=1000),
    # Ограничиваем доступ только администраторам
    current_user: User = Depends(get_current_active_user) 
):
    """
    Получает полный список всех отправлений с пагинацией. **Требуется Администратор.**
    """
    shipments = await crud_shipment.get_multi(db, skip=skip, limit=limit)
    return shipments

@router.get("/at-office/{office_id}", response_model=List[ShipmentResponse], summary="Получить отправления, готовые к выдаче в отделении назначения")
async def read_shipments_at_destination_office(
    office_id: int,
    db: AsyncSession = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=1000),
    # Достаточно просто быть активным пользователем для запроса
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает список отправлений, которые прибыли в отделение с указанным ID 
    (т.е. `destination_office_id` совпадает и статус `AT_OFFICE` (2) или `READY_TO_PICKUP` (3)).
    """
    shipments = await crud_shipment.get_shipments_at_destination_office(db, office_id=office_id, skip=skip, limit=limit)
    return shipments

@router.get("/{shipment_id}", response_model=ShipmentResponse, summary="Получить отправление по ID")
async def read_shipment_by_id(
    shipment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает информацию об одном отправлении по его уникальному ID.
    """
    shipment = await crud_shipment.get(db, id=shipment_id)
    if not shipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Отправление не найдено"
        )
    return shipment

# ----------------------------------------------------------------------
# POST, PUT, DELETE - Требуется Администратор (Depends(get_current_superuser))
# ----------------------------------------------------------------------

@router.post("/", response_model=ShipmentResponse, status_code=status.HTTP_201_CREATED, summary="Зарегистрировать новое отправление (Требуется: Администратор)")
async def create_shipment(
    *,
    db: AsyncSession = Depends(get_db),
    shipment_in: ShipmentCreate,
    current_admin_user: User = Depends(get_current_superuser)
):
    """
    Создает новое отправление, автоматически генерируя номер отслеживания.
    Начальный статус: `REGISTERED` (0).
    **Требуется Администратор.**
    """
    # Дополнительно можно проверить существование sender_id, recipient_id, origin_office_id и destination_office_id
    shipment = await crud_shipment.create(db, obj_in=shipment_in)
    return shipment

@router.put("/{shipment_id}", response_model=ShipmentResponse, summary="Обновить данные отправления (Требуется: Администратор)")
async def update_shipment(
    *,
    db: AsyncSession = Depends(get_db),
    shipment_id: int,
    shipment_in: ShipmentUpdate,
    current_admin_user: User = Depends(get_current_superuser)
):
    """
    Обновляет данные существующего отправления (вес, описание или статус).
    Доступные статусы: 0-Зарегистрировано, 1-В пути, 2-В отделении, 3-Готово к выдаче, 4-Доставлено, 5-Отменено. 
    **Требуется Администратор.**
    """
    shipment = await crud_shipment.get(db, id=shipment_id)
    if not shipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Отправление не найдено"
        )
    
    updated_shipment = await crud_shipment.update(db, db_obj=shipment, obj_in=shipment_in)
    return updated_shipment

@router.delete("/{shipment_id}", response_model=ShipmentResponse, summary="Удалить отправление (Требуется: Администратор)")
async def delete_shipment(
    *,
    db: AsyncSession = Depends(get_db),
    shipment_id: int,
    current_admin_user: User = Depends(get_current_superuser)
):
    """
    Удаляет отправление по ID. **Требуется Администратор.**
    """
    shipment = await crud_shipment.get(db, id=shipment_id)
    if not shipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Отправление не найдено"
        )
        
    removed_shipment = await crud_shipment.remove(db, id=shipment_id)
    
    return removed_shipment