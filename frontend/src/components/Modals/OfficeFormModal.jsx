import React, { useState, useEffect } from 'react';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Button from '../UI/Button';
import { createOffice, updateOffice } from '../../api/offices';

const OfficeFormModal = ({ isOpen, onClose, office, onSuccess }) => {
    const isEditing = !!office;

    const [formData, setFormData] = useState({
        name: '',
        city: '',
        address: '',
        latitude: '',
        longitude: ''
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    // Заполняем форму данными при редактировании
    useEffect(() => {
        if (office) {
            setFormData({
                name: office.name || '',
                city: office.city || '',
                address: office.address || '',
                latitude: office.latitude || '',
                longitude: office.longitude || ''
            });
        } else {
            // Сбрасываем форму при создании
            setFormData({
                name: '',
                city: '',
                address: '',
                latitude: '',
                longitude: ''
            });
        }
        setErrors({});
    }, [office, isOpen]);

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

        if (!formData.name.trim()) {
            newErrors.name = 'Название отделения обязательно';
        } else if (formData.name.length > 100) {
            newErrors.name = 'Название не должно превышать 100 символов';
        }

        if (!formData.city.trim()) {
            newErrors.city = 'Город обязателен';
        } else if (formData.city.length > 50) {
            newErrors.city = 'Название города не должно превышать 50 символов';
        }

        if (!formData.address.trim()) {
            newErrors.address = 'Адрес обязателен';
        }

        // Валидация координат
        if (formData.latitude) {
            const lat = parseFloat(formData.latitude);
            if (isNaN(lat) || lat < -90 || lat > 90) {
                newErrors.latitude = 'Широта должна быть числом от -90 до 90';
            }
        }

        if (formData.longitude) {
            const lng = parseFloat(formData.longitude);
            if (isNaN(lng) || lng < -180 || lng > 180) {
                newErrors.longitude = 'Долгота должна быть числом от -180 до 180';
            }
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
                name: formData.name.trim(),
                city: formData.city.trim(),
                address: formData.address.trim(),
            };

            // Добавляем координаты только если они заполнены
            if (formData.latitude) {
                submitData.latitude = parseFloat(formData.latitude);
            }
            if (formData.longitude) {
                submitData.longitude = parseFloat(formData.longitude);
            }

            if (isEditing) {
                await updateOffice(office.id, submitData);
            } else {
                await createOffice(submitData);
            }

            onSuccess();
            onClose();
        } catch (error) {
            console.error('Office form submit error:', error);
            if (error.response?.data?.detail) {
                // Если есть детальная ошибка от сервера
                setErrors({ general: error.response.data.detail });
            } else {
                setErrors({ general: isEditing ? 'Ошибка при обновлении отделения' : 'Ошибка при создании отделения' });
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
            title={isEditing ? 'Редактировать отделение' : 'Создать новое отделение'}
            size="lg"
        >
            <form onSubmit={handleSubmit}>
                {errors.general && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-600 text-sm">{errors.general}</p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Название отделения"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Например: Отделение №1"
                        error={errors.name}
                        required
                    />

                    <Input
                        label="Город"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="Например: Москва"
                        error={errors.city}
                        required
                    />
                </div>

                <Input
                    label="Адрес"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Полный адрес отделения"
                    error={errors.address}
                    required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Широта (опционально)"
                        type="number"
                        name="latitude"
                        value={formData.latitude}
                        onChange={handleInputChange}
                        placeholder="Например: 55.7558"
                        error={errors.latitude}
                        step="any"
                        min="-90"
                        max="90"
                    />

                    <Input
                        label="Долгота (опционально)"
                        type="number"
                        name="longitude"
                        value={formData.longitude}
                        onChange={handleInputChange}
                        placeholder="Например: 37.6176"
                        error={errors.longitude}
                        step="any"
                        min="-180"
                        max="180"
                    />
                </div>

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

export default OfficeFormModal;
