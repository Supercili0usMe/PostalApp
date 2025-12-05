import React, { useState, useEffect } from 'react';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Button from '../UI/Button';
import { createShipment, updateShipment } from '../../api/shipments';
import { getOffices } from '../../api/offices';
import { getUsers } from '../../api/users';

// Статусы посылок
const SHIPMENT_STATUSES = {
    0: 'Зарегистрировано',
    1: 'В пути',
    2: 'В отделении',
    3: 'Готово к выдаче',
    4: 'Доставлено',
    5: 'Отменено'
};

const ShipmentFormModal = ({ isOpen, onClose, shipment, officeId, onSuccess }) => {
    const isEditing = !!shipment;

    const [formData, setFormData] = useState({
        sender_id: '',
        recipient_id: '',
        origin_office_id: officeId || '', // Если передан officeId, используем его
        destination_office_id: '',
        weight_kg: '',
        description: '',
        estimated_delivery_date: '',
        status: 0 // Только при редактировании
    });

    const [offices, setOffices] = useState([]);
    const [users, setUsers] = useState([]);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [officesLoading, setOfficesLoading] = useState(false);
    const [usersLoading, setUsersLoading] = useState(false);

    // Загрузка списка отделений
    const loadOffices = async () => {
        try {
            setOfficesLoading(true);
            const data = await getOffices();
            setOffices(data);
        } catch (error) {
            console.error('Load offices error:', error);
        } finally {
            setOfficesLoading(false);
        }
    };

    // Загрузка списка пользователей
    const loadUsers = async () => {
        try {
            setUsersLoading(true);
            const data = await getUsers();
            setUsers(data);
        } catch (error) {
            console.error('Load users error:', error);
        } finally {
            setUsersLoading(false);
        }
    };

    // Заполняем форму данными при редактировании
    useEffect(() => {
        if (shipment) {
            setFormData({
                sender_id: shipment.sender_id || '',
                recipient_id: shipment.recipient_id || '',
                origin_office_id: shipment.origin_office_id || '',
                destination_office_id: shipment.destination_office_id || '',
                weight_kg: shipment.weight_kg || '',
                description: shipment.description || '',
                estimated_delivery_date: shipment.estimated_delivery_date ?
                    new Date(shipment.estimated_delivery_date).toISOString().split('T')[0] : '',
                status: shipment.status || 0
            });
        } else {
            // Сбрасываем форму при создании
            setFormData({
                sender_id: '',
                recipient_id: '',
                origin_office_id: officeId || '', // Если передан officeId, используем его
                destination_office_id: '',
                weight_kg: '',
                description: '',
                estimated_delivery_date: '',
                status: 0
            });
        }
        setErrors({});
    }, [shipment, officeId, isOpen]);

    // Загружаем отделения и пользователей при открытии модального окна
    useEffect(() => {
        if (isOpen) {
            loadOffices();
            loadUsers();
        }
    }, [isOpen]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Очищаем ошибку поля при изменении
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.sender_id) {
            newErrors.sender_id = 'Отправитель обязателен';
        }

        if (!formData.recipient_id) {
            newErrors.recipient_id = 'Получатель обязателен';
        }

        if (!formData.origin_office_id) {
            newErrors.origin_office_id = 'Отделение посылки обязательно';
        }

        if (!formData.destination_office_id) {
            newErrors.destination_office_id = 'Отделение назначения обязательно';
        }

        if (formData.origin_office_id === formData.destination_office_id) {
            newErrors.destination_office_id = 'Отделение посылки и назначения не могут совпадать';
        }

        if (!formData.weight_kg || formData.weight_kg <= 0) {
            newErrors.weight_kg = 'Вес должен быть положительным числом';
        }

        if (formData.weight_kg > 1000) {
            newErrors.weight_kg = 'Вес не должен превышать 1000 кг';
        }

        if (formData.description && formData.description.length > 255) {
            newErrors.description = 'Описание не должно превышать 255 символов';
        }

        if (isEditing && (formData.status < 0 || formData.status > 5)) {
            newErrors.status = 'Некорректный статус посылки';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            // Подготавливаем данные для отправки
            const submitData = {
                sender_id: parseInt(formData.sender_id),
                recipient_id: parseInt(formData.recipient_id),
                origin_office_id: parseInt(formData.origin_office_id),
                destination_office_id: parseInt(formData.destination_office_id),
                weight_kg: parseFloat(formData.weight_kg),
                description: formData.description.trim() || null
            };

            // Добавляем дату доставки, если она указана
            if (formData.estimated_delivery_date) {
                submitData.estimated_delivery_date = formData.estimated_delivery_date;
            }

            // Добавляем статус только при редактировании
            if (isEditing) {
                submitData.status = parseInt(formData.status);
            }

            if (isEditing) {
                await updateShipment(shipment.id, submitData);
            } else {
                await createShipment(submitData);
            }

            onSuccess();
            onClose();
        } catch (error) {
            console.error('Shipment form submit error:', error);
            if (error.response?.data?.detail) {
                // Если есть детальная ошибка от сервера
                setErrors({ general: error.response.data.detail });
            } else {
                setErrors({ general: isEditing ? 'Ошибка при обновлении посылки' : 'Ошибка при создании посылки' });
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            onClose();
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={isEditing ? 'Редактировать посылку' : 'Создать новую посылку'}
            size="lg"
        >
            <form onSubmit={handleSubmit}>
                {errors.general && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-600 text-sm">{errors.general}</p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Отправитель <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="sender_id"
                            value={formData.sender_id}
                            onChange={handleInputChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                                errors.sender_id ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'
                            }`}
                            required
                            disabled={usersLoading}
                        >
                            <option value="">
                                {usersLoading ? 'Загрузка...' : 'Выберите отправителя'}
                            </option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.full_name || 'Без имени'} ({user.email})
                                </option>
                            ))}
                        </select>
                        {errors.sender_id && (
                            <p className="mt-1 text-sm text-red-600">{errors.sender_id}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Получатель <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="recipient_id"
                            value={formData.recipient_id}
                            onChange={handleInputChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                                errors.recipient_id ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'
                            }`}
                            required
                            disabled={usersLoading}
                        >
                            <option value="">
                                {usersLoading ? 'Загрузка...' : 'Выберите получателя'}
                            </option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.full_name || 'Без имени'} ({user.email})
                                </option>
                            ))}
                        </select>
                        {errors.recipient_id && (
                            <p className="mt-1 text-sm text-red-600">{errors.recipient_id}</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Отделение посылки <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="origin_office_id"
                            value={formData.origin_office_id}
                            onChange={handleInputChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                                errors.origin_office_id ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'
                            }`}
                            required
                            disabled={officesLoading}
                        >
                            <option value="">
                                {officesLoading ? 'Загрузка...' : 'Выберите отделение посылки'}
                            </option>
                            {offices.map(office => (
                                <option key={office.id} value={office.id}>
                                    {office.name} - {office.city}
                                </option>
                            ))}
                        </select>
                        {errors.origin_office_id && (
                            <p className="mt-1 text-sm text-red-600">{errors.origin_office_id}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Отделение назначения <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="destination_office_id"
                            value={formData.destination_office_id}
                            onChange={handleInputChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                                errors.destination_office_id ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'
                            }`}
                            required
                            disabled={officesLoading}
                        >
                            <option value="">
                                {officesLoading ? 'Загрузка...' : 'Выберите отделение назначения'}
                            </option>
                            {offices.map(office => (
                                <option key={office.id} value={office.id}>
                                    {office.name} - {office.city}
                                </option>
                            ))}
                        </select>
                        {errors.destination_office_id && (
                            <p className="mt-1 text-sm text-red-600">{errors.destination_office_id}</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Вес (кг)"
                        type="number"
                        name="weight_kg"
                        value={formData.weight_kg}
                        onChange={handleInputChange}
                        placeholder="Например: 2.5"
                        error={errors.weight_kg}
                        required
                        min="0.1"
                        max="1000"
                        step="0.1"
                    />

                    <Input
                        label="Дата доставки (опционально)"
                        type="date"
                        name="estimated_delivery_date"
                        value={formData.estimated_delivery_date}
                        onChange={handleInputChange}
                        error={errors.estimated_delivery_date}
                    />
                </div>

                {isEditing && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Статус
                        </label>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                                errors.status ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'
                            }`}
                        >
                            {Object.entries(SHIPMENT_STATUSES).map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                        {errors.status && (
                            <p className="mt-1 text-sm text-red-600">{errors.status}</p>
                        )}
                    </div>
                )}

                <Input
                    label="Описание (опционально)"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Краткое описание содержимого посылки"
                    error={errors.description}
                />

                <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        disabled={loading}
                    >
                        Отмена
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        loading={loading}
                        disabled={loading}
                    >
                        {isEditing ? 'Обновить' : 'Создать'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default ShipmentFormModal;
