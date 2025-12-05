// frontend/src/pages/Level1_Offices/OfficeList.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../utils/constants';
import { getOffices, deleteOffice } from '../../api/offices';
import Button from '../../components/UI/Button';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import OfficeFormModal from '../../components/Modals/OfficeFormModal';
import ConfirmDeleteModal from '../../components/Modals/ConfirmDeleteModal';

const OfficeList = () => {
    const navigate = useNavigate();
    const { user, hasAccess } = useAuth();
    const [offices, setOffices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Модальные окна
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingOffice, setEditingOffice] = useState(null);
    const [deletingOffice, setDeletingOffice] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // Загрузка списка отделений
    const loadOffices = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await getOffices();
            setOffices(data);
        } catch (error) {
            console.error('Load offices error:', error);
            setError('Не удалось загрузить список отделений');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOffices();
    }, []);

    // Фильтрация отделений по поисковому запросу
    const filteredOffices = offices.filter(office =>
        office.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        office.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        office.address.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Обработчики модальных окон
    const handleCreateSuccess = () => {
        loadOffices();
    };

    const handleEditSuccess = () => {
        loadOffices();
        setEditingOffice(null);
    };

    const handleDeleteConfirm = async () => {
        if (!deletingOffice) return;

        try {
            setDeleteLoading(true);
            await deleteOffice(deletingOffice.id);
            loadOffices();
            setDeletingOffice(null);
        } catch (error) {
            console.error('Delete office error:', error);
            setError('Не удалось удалить отделение');
        } finally {
            setDeleteLoading(false);
        }
    };

    // Проверка прав доступа
    const isAdmin = hasAccess(USER_ROLES.ADMIN);

    if (loading) {
        return (
            <div className="bg-white dark:bg-gray-800 p-8 shadow-lg rounded-xl">
                <div className="flex items-center justify-center py-12">
                    <LoadingSpinner size="lg" />
                    <span className="ml-3 text-gray-600 dark:text-gray-300">Загрузка отделений...</span>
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
                        {hasAccess(USER_ROLES.ADMIN) ? 'Почтовые отделения' : 'Почтовые отделения'}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-300 mt-1">
                        Просмотр и управление списком почтовых отделений
                    </p>
                </div>

                {isAdmin && (
                    <Button
                        onClick={() => setShowCreateModal(true)}
                        variant="primary"
                        size="md"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Создать отделение
                    </Button>
                )}
            </div>

            {/* Информационное сообщение только для админов */}
            {isAdmin && (
                <div className="p-4 border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg mb-6">
                    <p>Администраторы могут создавать, редактировать и удалять отделения. Нажав на иконку посылки, вы увидите все посылки в выбранном отделении.</p>
                </div>
            )}

            {/* Информационное сообщение для обычных пользователей */}
            {!isAdmin && (
                <div className="p-4 border-l-4 border-green-500 bg-green-50 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg mb-6">
                    <p>Нажав на иконку посылки в карточке отделения, вы сможете просмотреть список ваших посылок, ожидающих выдачи в выбранном отделении.</p>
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
                    placeholder="Поиск по названию, городу или адресу..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
            </div>

            {/* Список отделений */}
            {filteredOffices.length === 0 ? (
                <div className="text-center py-12">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">Нет отделений</h3>
                    <p className="mt-1 text-sm text-gray-500">
                        {searchTerm ? 'По вашему запросу ничего не найдено.' : 'Список отделений пуст.'}
                    </p>
                    {isAdmin && !searchTerm && (
                        <div className="mt-6">
                            <Button onClick={() => setShowCreateModal(true)} variant="primary">
                                Создать первое отделение
                            </Button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredOffices.map((office) => (
                        <div key={office.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow bg-white dark:bg-gray-800">
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{office.name}</h3>
                                <div className="flex space-x-1">
                                    <button
                                        onClick={() => navigate(`/shipments/office/${office.id}`)}
                                        className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 p-1"
                                        title={isAdmin ? "Показать все посылки" : "Показать мои посылки"}
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                        </svg>
                                    </button>
                                    {isAdmin && (
                                        <>
                                            <button
                                                onClick={() => setEditingOffice(office)}
                                                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 p-1"
                                                title="Редактировать"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => setDeletingOffice(office)}
                                                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 p-1"
                                                title="Удалить"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                                <p><span className="font-medium text-gray-700 dark:text-gray-300">Город:</span> <span className="text-gray-900 dark:text-gray-100">{office.city}</span></p>
                                <p><span className="font-medium text-gray-700 dark:text-gray-300">Адрес:</span> <span className="text-gray-900 dark:text-gray-100">{office.address}</span></p>
                                {(office.latitude && office.longitude) && (
                                    <p><span className="font-medium text-gray-700 dark:text-gray-300">Координаты:</span> <span className="text-gray-900 dark:text-gray-100">{office.latitude}°, {office.longitude}°</span></p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Статистика */}
            <div className="mt-6 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                    Показано {filteredOffices.length} из {offices.length} отделений
                    {searchTerm && ` (поиск: "${searchTerm}")`}
                </p>
            </div>

            {/* Модальные окна */}
            <OfficeFormModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={handleCreateSuccess}
            />

            <OfficeFormModal
                isOpen={!!editingOffice}
                onClose={() => setEditingOffice(null)}
                office={editingOffice}
                onSuccess={handleEditSuccess}
            />

            <ConfirmDeleteModal
                isOpen={!!deletingOffice}
                onClose={() => setDeletingOffice(null)}
                onConfirm={handleDeleteConfirm}
                title="Удалить отделение"
                message={`Вы уверены, что хотите удалить отделение "${deletingOffice?.name}"? Это действие нельзя отменить.`}
                loading={deleteLoading}
            />
        </div>
    );
};

export default OfficeList;