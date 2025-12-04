from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload, joinedload

from app.api.deps import get_db, get_current_active_user, get_current_superuser
from app.crud.crud_postal import shipment as crud_shipment
from app.schemas.shipment import ShipmentCreate, ShipmentUpdate, ShipmentResponse, ShipmentDeleteResponse
from app.models.user import User
from app.models.postal import Shipment, ShipmentStatus

router = APIRouter()

# ----------------------------------------------------------------------
# GET (Чтение) - Доступен АУТЕНТИФИЦИРОВАННЫМ пользователям
# ----------------------------------------------------------------------

@router.get("/", response_model=List[ShipmentResponse], summary="Получить список всех посылок (Требуется: Администратор)")
async def read_all_shipments(
    db: AsyncSession = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=1000),
    # Ограничиваем доступ только администраторам
    current_user: User = Depends(get_current_superuser)
):
    """
    Получает полный список всех посылок с пагинацией. **Требуется Администратор.**
    """
    stmt = select(Shipment).offset(skip).limit(limit)
    result = await db.execute(stmt)
    shipments = result.scalars().all()

    # Создаем список словарей для ответа, не модифицируя SQLAlchemy объекты
    response_data = []
    for shipment in shipments:
        shipment_dict = {
            "id": shipment.id,
            "tracking_number": shipment.tracking_number,
            "description": shipment.description,
            "weight_kg": shipment.weight_kg,
            "sender_id": shipment.sender_id,
            "recipient_id": shipment.recipient_id,
            "origin_office_id": shipment.origin_office_id,
            "destination_office_id": shipment.destination_office_id,
            "status": shipment.status,
            "estimated_delivery_date": shipment.estimated_delivery_date,
            "delivered_at": shipment.delivered_at,
            "sender": None,
            "recipient": None
        }

        # Загружаем отправителя
        if shipment.sender_id:
            sender_stmt = select(User).where(User.id == shipment.sender_id)
            sender_result = await db.execute(sender_stmt)
            sender = sender_result.scalar_one_or_none()
            if sender:
                shipment_dict["sender"] = {
                    "id": sender.id,
                    "email": sender.email,
                    "full_name": sender.full_name
                }

        # Загружаем получателя
        if shipment.recipient_id:
            recipient_stmt = select(User).where(User.id == shipment.recipient_id)
            recipient_result = await db.execute(recipient_stmt)
            recipient = recipient_result.scalar_one_or_none()
            if recipient:
                shipment_dict["recipient"] = {
                    "id": recipient.id,
                    "email": recipient.email,
                    "full_name": recipient.full_name
                }

        response_data.append(shipment_dict)

    return response_data

@router.get("/at-office/{office_id}", response_model=List[ShipmentResponse], summary="Получить посылки, готовые к выдаче в отделении назначения")
async def read_shipments_at_destination_office(
    office_id: int,
    db: AsyncSession = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=1000),
    # Достаточно просто быть активным пользователем для запроса
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает список посылок, которые прибыли в отделение с указанным ID
    (т.е. `destination_office_id` совпадает и статус `AT_OFFICE` (2) или `READY_TO_PICKUP` (3)).
    """
    stmt = (
        select(Shipment)
        .where(Shipment.destination_office_id == office_id)
        .offset(skip)
        .limit(limit)
    )
    result = await db.execute(stmt)
    shipments = result.scalars().all()

    # Создаем список словарей для ответа, не модифицируя SQLAlchemy объекты
    response_data = []
    for shipment in shipments:
        shipment_dict = {
            "id": shipment.id,
            "tracking_number": shipment.tracking_number,
            "description": shipment.description,
            "weight_kg": shipment.weight_kg,
            "sender_id": shipment.sender_id,
            "recipient_id": shipment.recipient_id,
            "origin_office_id": shipment.origin_office_id,
            "destination_office_id": shipment.destination_office_id,
            "status": shipment.status,
            "estimated_delivery_date": shipment.estimated_delivery_date,
            "delivered_at": shipment.delivered_at,
            "sender": None,
            "recipient": None
        }

        # Загружаем отправителя
        if shipment.sender_id:
            sender_stmt = select(User).where(User.id == shipment.sender_id)
            sender_result = await db.execute(sender_stmt)
            sender = sender_result.scalar_one_or_none()
            if sender:
                shipment_dict["sender"] = {
                    "id": sender.id,
                    "email": sender.email,
                    "full_name": sender.full_name
                }

        # Загружаем получателя
        if shipment.recipient_id:
            recipient_stmt = select(User).where(User.id == shipment.recipient_id)
            recipient_result = await db.execute(recipient_stmt)
            recipient = recipient_result.scalar_one_or_none()
            if recipient:
                shipment_dict["recipient"] = {
                    "id": recipient.id,
                    "email": recipient.email,
                    "full_name": recipient.full_name
                }

        response_data.append(shipment_dict)

    return response_data

@router.get("/my-shipments", response_model=List[ShipmentResponse], summary="Получить посылки текущего пользователя")
async def read_user_shipments(
    db: AsyncSession = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=1000),
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает список посылок, где текущий пользователь является отправителем или получателем.
    """
    stmt = (
        select(Shipment)
        .where(or_(Shipment.sender_id == current_user.id, Shipment.recipient_id == current_user.id))
        .offset(skip)
        .limit(limit)
    )
    result = await db.execute(stmt)
    shipments = result.scalars().all()

    # Создаем список словарей для ответа, не модифицируя SQLAlchemy объекты
    response_data = []
    for shipment in shipments:
        shipment_dict = {
            "id": shipment.id,
            "tracking_number": shipment.tracking_number,
            "description": shipment.description,
            "weight_kg": shipment.weight_kg,
            "sender_id": shipment.sender_id,
            "recipient_id": shipment.recipient_id,
            "origin_office_id": shipment.origin_office_id,
            "destination_office_id": shipment.destination_office_id,
            "status": shipment.status,
            "estimated_delivery_date": shipment.estimated_delivery_date,
            "delivered_at": shipment.delivered_at,
            "sender": None,
            "recipient": None
        }

        # Загружаем отправителя
        if shipment.sender_id:
            sender_stmt = select(User).where(User.id == shipment.sender_id)
            sender_result = await db.execute(sender_stmt)
            sender = sender_result.scalar_one_or_none()
            if sender:
                shipment_dict["sender"] = {
                    "id": sender.id,
                    "email": sender.email,
                    "full_name": sender.full_name
                }

        # Загружаем получателя
        if shipment.recipient_id:
            recipient_stmt = select(User).where(User.id == shipment.recipient_id)
            recipient_result = await db.execute(recipient_stmt)
            recipient = recipient_result.scalar_one_or_none()
            if recipient:
                shipment_dict["recipient"] = {
                    "id": recipient.id,
                    "email": recipient.email,
                    "full_name": recipient.full_name
                }

        response_data.append(shipment_dict)

    return response_data

@router.get("/{shipment_id}", response_model=ShipmentResponse, summary="Получить посылку по ID")
async def read_shipment_by_id(
    shipment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Получает информацию об одной посылке по ее уникальному ID.
    """
    stmt = select(Shipment).where(Shipment.id == shipment_id)
    result = await db.execute(stmt)
    shipment = result.scalar_one_or_none()
    if not shipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Отправление не найдено"
        )

    # Создаем словарь для ответа, не модифицируя SQLAlchemy объект
    shipment_dict = {
        "id": shipment.id,
        "tracking_number": shipment.tracking_number,
        "description": shipment.description,
        "weight_kg": shipment.weight_kg,
        "sender_id": shipment.sender_id,
        "recipient_id": shipment.recipient_id,
        "origin_office_id": shipment.origin_office_id,
        "destination_office_id": shipment.destination_office_id,
        "status": shipment.status,
        "estimated_delivery_date": shipment.estimated_delivery_date,
        "delivered_at": shipment.delivered_at,
        "sender": None,
        "recipient": None
    }

    # Загружаем отправителя
    if shipment.sender_id:
        sender_stmt = select(User).where(User.id == shipment.sender_id)
        sender_result = await db.execute(sender_stmt)
        sender = sender_result.scalar_one_or_none()
        if sender:
            shipment_dict["sender"] = {
                "id": sender.id,
                "email": sender.email,
                "full_name": sender.full_name
            }

    # Загружаем получателя
    if shipment.recipient_id:
        recipient_stmt = select(User).where(User.id == shipment.recipient_id)
        recipient_result = await db.execute(recipient_stmt)
        recipient = recipient_result.scalar_one_or_none()
        if recipient:
            shipment_dict["recipient"] = {
                "id": recipient.id,
                "email": recipient.email,
                "full_name": recipient.full_name
            }

    return shipment_dict

# ----------------------------------------------------------------------
# POST, PUT, DELETE - Требуется Администратор (Depends(get_current_superuser))
# ----------------------------------------------------------------------

@router.post("/", response_model=ShipmentResponse, status_code=status.HTTP_201_CREATED, summary="Зарегистрировать новую посылку (Требуется: Администратор)")
async def create_shipment(
    *,
    db: AsyncSession = Depends(get_db),
    shipment_in: ShipmentCreate,
    current_admin_user: User = Depends(get_current_superuser)
):
    """
    Создает новую посылку, автоматически генерируя номер отслеживания.
    Начальный статус: `REGISTERED` (0).
    **Требуется Администратор.**
    """
    # Дополнительно можно проверить существование sender_id, recipient_id, origin_office_id и destination_office_id
    shipment = await crud_shipment.create(db, obj_in=shipment_in)
    return shipment

@router.put("/{shipment_id}", response_model=ShipmentResponse, summary="Обновить данные посылки (Требуется: Администратор)")
async def update_shipment(
    *,
    db: AsyncSession = Depends(get_db),
    shipment_id: int,
    shipment_in: ShipmentUpdate,
    current_admin_user: User = Depends(get_current_superuser)
):
    """
    Обновляет данные существующей посылки (вес, описание или статус).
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

    # После обновления заново загружаем объект с связанными данными
    await db.refresh(updated_shipment, ['sender', 'recipient'])

    return updated_shipment

@router.delete("/{shipment_id}", response_model=ShipmentDeleteResponse, summary="Удалить посылку (Требуется: Администратор)")
async def delete_shipment(
    *,
    db: AsyncSession = Depends(get_db),
    shipment_id: int,
    current_admin_user: User = Depends(get_current_superuser)
):
    """
    Удаляет посылку по ID. **Требуется Администратор.**
    """
    shipment = await crud_shipment.get(db, id=shipment_id)
    if not shipment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Посылка не найдена"
        )

    # Сохраняем данные перед удалением для ответа
    shipment_data = {
        "id": shipment.id,
        "tracking_number": shipment.tracking_number
    }

    # Удаляем посылку
    await crud_shipment.remove(db, id=shipment_id)

    return ShipmentDeleteResponse(**shipment_data)