// frontend/src/pages/Level2_Shipments/ShipmentList.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../utils/constants';
import { getShipments, getShipmentsAtOffice, getMyShipments, deleteShipment, getShipmentById } from '../../api/shipments';
import { getOfficeById } from '../../api/offices';
import { getCurrentUser } from '../../api/users';
import Button from '../../components/UI/Button';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import ShipmentFormModal from '../../components/Modals/ShipmentFormModal';
import ConfirmDeleteModal from '../../components/Modals/ConfirmDeleteModal';

// Статусы посылок
const SHIPMENT_STATUSES = {
    0: { label: 'Зарегистрировано', color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200' },
    1: { label: 'В пути', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
    2: { label: 'В отделении', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
    3: { label: 'Готово к выдаче', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
    4: { label: 'Доставлено', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
    5: { label: 'Отменено', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' }
};

const ShipmentList = () => {
    const { officeId } = useParams();
    const navigate = useNavigate();
    const { user, hasAccess } = useAuth();

    const [shipments, setShipments] = useState([]);
    const [office, setOffice] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [officeLoading, setOfficeLoading] = useState(false);
    const [userLoading, setUserLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Модальные окна
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingShipment, setEditingShipment] = useState(null);
    const [deletingShipment, setDeletingShipment] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // Загрузка данных отделения (если передан officeId)
    const loadOffice = async () => {
        if (!officeId) return;

        try {
            setOfficeLoading(true);
            const officeData = await getOfficeById(parseInt(officeId));
            setOffice(officeData);
        } catch (error) {
            console.error('Load office error:', error);
            setError('Не удалось загрузить данные отделения');
        } finally {
            setOfficeLoading(false);
        }
    };

    // Загрузка данных текущего пользователя
    const loadCurrentUser = async () => {
        try {
            setUserLoading(true);
            const userData = await getCurrentUser();
            setCurrentUser(userData);
        } catch (error) {
            console.error('Load current user error:', error);
        } finally {
            setUserLoading(false);
        }
    };

    // Загрузка списка посылок
    const loadShipments = async () => {
        if (!currentUser) return;

        try {
            setLoading(true);
            setError('');
            let data;

            if (officeId) {
                if (hasAccess(USER_ROLES.ADMIN)) {
                    // Админ видит все посылки в отделении
                    data = await getShipmentsAtOffice(parseInt(officeId));
                } else {
                    // Обычный пользователь видит только свои посылки в этом отделении
                    const myShipments = await getMyShipments();
                    // Фильтруем посылки, которые должны быть доставлены в это отделение
                    data = myShipments.filter(shipment => shipment.destination_office_id === parseInt(officeId));
                }
            } else {
                if (hasAccess(USER_ROLES.ADMIN)) {
                    // Админ видит все посылки
                    data = await getShipments();
                } else {
                    // Обычный пользователь видит только свои посылки
                    data = await getMyShipments();
                }
            }

            setShipments(data);
        } catch (error) {
            console.error('Load shipments error:', error);
            if (error.response?.status === 403) {
                setError('У вас нет прав для просмотра посылок');
            } else {
                setError('Не удалось загрузить список посылок');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOffice();
        loadCurrentUser();
    }, [officeId]);

    useEffect(() => {
        if (currentUser) {
            loadShipments();
        }
    }, [currentUser, officeId]);

    // Фильтрация посылок по поисковому запросу
    const filteredShipments = shipments.filter(shipment =>
        shipment.tracking_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (shipment.sender?.full_name && shipment.sender.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (shipment.recipient?.full_name && shipment.recipient.full_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        shipment.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Обработчики модальных окон
    const handleCreateSuccess = () => {
        loadShipments();
    };

    const handleEditSuccess = () => {
        loadShipments();
        setEditingShipment(null);
    };

    const handleDeleteConfirm = async () => {
        if (!deletingShipment) return;

        try {
            setDeleteLoading(true);
            await deleteShipment(deletingShipment.id);
            loadShipments();
            setDeletingShipment(null);
        } catch (error) {
            console.error('Delete shipment error:', error);
            setError('Не удалось удалить посылку');
        } finally {
            setDeleteLoading(false);
        }
    };

    // Проверка прав доступа
    const isAdmin = hasAccess(USER_ROLES.ADMIN);

    // Форматирование даты
    const formatDate = (dateString) => {
        if (!dateString) return 'Не указана';
        return new Date(dateString).toLocaleDateString('ru-RU');
    };

    if (loading || officeLoading || userLoading) {
        return (
            <div className="bg-white dark:bg-gray-800 p-8 shadow-lg rounded-xl">
                <div className="flex items-center justify-center py-12">
                    <LoadingSpinner size="lg" />
                    <span className="ml-3 text-gray-600 dark:text-gray-400">
                        {officeLoading ? 'Загрузка данных отделения...' : 'Загрузка посылок...'}
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-8 shadow-lg rounded-xl">
            {/* Заголовок */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        {officeId
                            ? hasAccess(USER_ROLES.ADMIN)
                                ? `Посылки отделения: ${office?.name || 'Загрузка...'}`
                                : `Мои посылки в отделении: ${office?.name || 'Загрузка...'}`
                            : hasAccess(USER_ROLES.ADMIN)
                                ? 'Все посылки'
                                : 'Мои посылки'
                        }
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        {officeId
                            ? hasAccess(USER_ROLES.ADMIN)
                                ? `Просмотр всех посылок, готовых к выдаче в отделении ${office?.city || ''}`
                                : `Просмотр ваших посылок, ожидающих выдачи в отделении ${office?.city || ''}`
                            : hasAccess(USER_ROLES.ADMIN)
                                ? 'Просмотр всех посылок системы'
                                : 'Просмотр ваших посылок'
                        }
                    </p>
                </div>

                <div className="flex space-x-3">
                    {officeId && (
                        <Button
                            onClick={() => navigate('/offices')}
                            variant="outline"
                            size="sm"
                        >
                            Назад к отделениям
                        </Button>
                    )}

                    {isAdmin && (
                        <Button
                            onClick={() => setShowCreateModal(true)}
                            variant="primary"
                            size="sm"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Создать посылку
                        </Button>
                    )}
                </div>
            </div>

            {/* Информационное сообщение только для админов */}
            {isAdmin && (
                <div className="p-4 border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg mb-6">
                    <p>Администраторы могут создавать, редактировать и удалять посылки.</p>
                </div>
            )}

            {/* Ошибка */}
            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600">{error}</p>
                </div>
            )}

            {/* Поиск */}
            <div className="mb-6">
                <input
                    type="text"
                    placeholder="Поиск по трек-номеру или описанию..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
            </div>

            {/* Список посылок */}
            {filteredShipments.length === 0 ? (
                <div className="text-center py-12">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">Нет посылок</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {searchTerm
                            ? 'По вашему запросу ничего не найдено.'
                            : officeId
                                ? hasAccess(USER_ROLES.ADMIN)
                                    ? 'В этом отделении нет посылок, готовых к выдаче.'
                                    : 'У вас нет посылок, ожидающих выдачи в этом отделении.'
                                : 'Список посылок пуст.'
                        }
                    </p>
                    {isAdmin && !searchTerm && !officeId && (
                        <div className="mt-6">
                            <Button onClick={() => setShowCreateModal(true)} variant="primary">
                                Создать первую посылку
                            </Button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredShipments.map((shipment) => (
                        <div key={shipment.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow bg-white dark:bg-gray-800">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center space-x-3">
                                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                                        #{shipment.tracking_number}
                                    </h3>
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${SHIPMENT_STATUSES[shipment.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                                        {SHIPMENT_STATUSES[shipment.status]?.label || 'Неизвестный статус'}
                                    </span>
                                </div>

                                {isAdmin && (
                                    <div className="flex space-x-1">
                                        <button
                                            onClick={() => setEditingShipment(shipment)}
                                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 p-1"
                                            title="Редактировать"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => setDeletingShipment(shipment)}
                                            className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 p-1"
                                            title="Удалить"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                                <div>
                                    <p className="font-medium text-gray-700 dark:text-gray-300">Отправитель:</p>
                                    <p className="text-gray-600 dark:text-gray-300">
                                        {shipment.sender?.email ||
                                         (shipment.sender_id ? `ID: ${shipment.sender_id}` : 'Не указан')}
                                    </p>
                                </div>

                                <div>
                                    <p className="font-medium text-gray-700 dark:text-gray-300">Получатель:</p>
                                    <p className="text-gray-600 dark:text-gray-300">
                                        {shipment.recipient?.email ||
                                         (shipment.recipient_id ? `ID: ${shipment.recipient_id}` : 'Не указан')}
                                    </p>
                                </div>

                                <div>
                                    <p className="font-medium text-gray-700 dark:text-gray-300">Вес:</p>
                                    <p className="text-gray-600 dark:text-gray-300">{shipment.weight_kg} кг</p>
                                </div>

                                <div>
                                    <p className="font-medium text-gray-700 dark:text-gray-300">Дата доставки:</p>
                                    <p className="text-gray-600 dark:text-gray-300">{formatDate(shipment.estimated_delivery_date)}</p>
                                </div>
                            </div>

                            {shipment.description && (
                                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-600">
                                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm">Описание:</p>
                                    <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">{shipment.description}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Статистика */}
            <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Показано {filteredShipments.length} из {shipments.length} посылок
                    {searchTerm && ` (поиск: "${searchTerm}")`}
                </p>
            </div>

            {/* Модальные окна */}
            <ShipmentFormModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                officeId={officeId ? parseInt(officeId) : null}
                onSuccess={handleCreateSuccess}
            />

            <ShipmentFormModal
                isOpen={!!editingShipment}
                onClose={() => setEditingShipment(null)}
                shipment={editingShipment}
                onSuccess={handleEditSuccess}
            />

            <ConfirmDeleteModal
                isOpen={!!deletingShipment}
                onClose={() => setDeletingShipment(null)}
                onConfirm={handleDeleteConfirm}
                title="Удалить посылку"
                message={`Вы уверены, что хотите удалить посылку "${deletingShipment?.tracking_number}"? Это действие нельзя отменить.`}
                loading={deleteLoading}
            />
        </div>
    );
};

export default ShipmentList;