import React, { useState, useEffect } from 'react';
import { Package, MapPin, ChevronRight, Users, Building, TrendingUp, Edit, Trash2, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../utils/constants';
import { getSystemStats, getAllUsers, updateUser, deleteUser } from '../../api/admin';
import ConfirmDeleteModal from '../../components/Modals/ConfirmDeleteModal';

const Card = ({ title, value, icon: Icon, colorClass }) => (
    <div className={`bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border-l-4 ${colorClass}`}>
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
                <p className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">{value}</p>
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-full">
                <Icon className="w-6 h-6 text-gray-400 dark:text-gray-500" />
            </div>
        </div>
    </div>
);


const AdminPanel = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [userToEdit, setUserToEdit] = useState(null);
    const [editFormData, setEditFormData] = useState({
        email: '',
        full_name: '',
        role: 0
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                // Загружаем статистику и пользователей параллельно
                const [statsData, usersData] = await Promise.all([
                    getSystemStats(),
                    getAllUsers({ limit: 100 })
                ]);
                setStats(statsData);
                setUsers(usersData);
                setError(null);
            } catch (err) {
                console.error('Failed to load data:', err);
                setError('Не удалось загрузить данные');
                // Устанавливаем значения по умолчанию в случае ошибки
                setStats({
                    total_shipments: 0,
                    active_shipments: 0,
                    in_transit_shipments: 0,
                    ready_for_pickup_shipments: 0,
                    canceled_shipments: 0,
                    total_users: 0,
                    total_offices: 0,
                    delivered: 0
                });
                setUsers([]);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleDeleteUser = async (userId) => {
        try {
            await deleteUser(userId);
            setUsers(users.filter(u => u.id !== userId));
            setDeleteModalOpen(false);
            setUserToDelete(null);
        } catch (err) {
            console.error('Failed to delete user:', err);
            setError('Не удалось удалить пользователя');
        }
    };

    const handleUpdateUserRole = async (userId, newRole) => {
        try {
            await updateUser(userId, { role: newRole });
            setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
        } catch (err) {
            console.error('Failed to update user role:', err);
            setError('Не удалось обновить роль пользователя');
        }
    };

    const handleEditUser = (userItem) => {
        setUserToEdit(userItem);
        setEditFormData({
            email: userItem.email,
            full_name: userItem.full_name || '',
            role: userItem.role
        });
        setEditModalOpen(true);
    };

    const handleEditFormChange = (e) => {
        const { name, value } = e.target;
        setEditFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateUser(userToEdit.id, editFormData);
            setUsers(users.map(u => u.id === userToEdit.id ? { ...u, ...editFormData } : u));
            setEditModalOpen(false);
            setUserToEdit(null);
        } catch (err) {
            console.error('Failed to update user:', err);
            setError('Не удалось обновить данные пользователя');
        }
    };

    const getRoleName = (role) => {
        switch (role) {
            case USER_ROLES.CLIENT: return 'Клиент';
            case USER_ROLES.EMPLOYEE: return 'Сотрудник';
            case USER_ROLES.ADMIN: return 'Администратор';
            default: return 'Неизвестно';
        }
    };

    const getCardData = () => {
        if (!stats) return [];

        const cardData = [
            { title: 'Активные посылки', value: stats.active_shipments, icon: Package, colorClass: 'border-indigo-500' },
            { title: 'В пути', value: stats.in_transit_shipments, icon: ChevronRight, colorClass: 'border-yellow-500' },
            { title: 'Ожидают выдачи', value: stats.ready_for_pickup_shipments, icon: MapPin, colorClass: 'border-green-500' },
            { title: 'Отменённые', value: stats.canceled_shipments, icon: Package, colorClass: 'border-red-500' },
            { title: 'Пользователи', value: stats.total_users, icon: Users, colorClass: 'border-purple-500' },
            { title: 'Отделения', value: stats.total_offices, icon: Building, colorClass: 'border-teal-500' },
        ];

        if (user.role !== USER_ROLES.CLIENT) {
            cardData.unshift(
                { title: 'Все посылки', value: stats.total_shipments, icon: TrendingUp, colorClass: 'border-blue-500' },
                { title: 'Доставлено', value: stats.delivered, icon: Package, colorClass: 'border-green-600' }
            );
        }

        return cardData;
    };

    const cardData = getCardData();

    if (loading) {
        return (
            <div className="space-y-8">
                {/* Загрузка */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[...Array(6)].map((_, index) => (
                        <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-gray-300 animate-pulse">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                                </div>
                                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Ошибка */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Статистика */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {cardData.map((data, index) => (
                    <Card key={index} {...data} />
                ))}
            </div>

            {/* Управление пользователями */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Пользователи</h2>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-500 transition-colors">
                        <UserPlus className="w-4 h-4" />
                        <span>Добавить пользователя</span>
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">ID</th>
                                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Email</th>
                                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Имя</th>
                                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Роль</th>
                                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Статус</th>
                                <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length > 0 ? (
                                users.map((userItem) => (
                                    <tr key={userItem.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                        <td className="py-3 px-4 font-mono text-gray-600 dark:text-gray-400">{userItem.id}</td>
                                        <td className="py-3 px-4 text-gray-900 dark:text-gray-100">{userItem.email}</td>
                                        <td className="py-3 px-4 text-gray-900 dark:text-gray-100">{userItem.full_name || '—'}</td>
                                        <td className="py-3 px-4">
                                            <select
                                                value={userItem.role}
                                                onChange={(e) => handleUpdateUserRole(userItem.id, parseInt(e.target.value))}
                                                className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                                disabled={userItem.id === user.id} // Нельзя изменить свою роль
                                            >
                                                <option value={USER_ROLES.CLIENT}>Клиент</option>
                                                <option value={USER_ROLES.EMPLOYEE}>Сотрудник</option>
                                                <option value={USER_ROLES.ADMIN}>Администратор</option>
                                            </select>
                                        </td>
                                        <td className="py-3 px-4">
                                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                                userItem.is_active
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                                {userItem.is_active ? 'Активен' : 'Неактивен'}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => handleEditUser(userItem)}
                                                    className="p-1 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                                    title="Редактировать"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                {userItem.id !== user.id && (
                                                    <button
                                                        onClick={() => {
                                                            setUserToDelete(userItem);
                                                            setDeleteModalOpen(true);
                                                        }}
                                                        className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                                        title="Удалить"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center py-8 text-gray-500">
                                        Нет пользователей
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Модальное окно редактирования пользователя */}
            {editModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                            Редактировать пользователя
                        </h2>
                        <form onSubmit={handleEditSubmit}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={editFormData.email}
                                        onChange={handleEditFormChange}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Полное имя
                                    </label>
                                    <input
                                        type="text"
                                        name="full_name"
                                        value={editFormData.full_name}
                                        onChange={handleEditFormChange}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Роль
                                    </label>
                                    <select
                                        name="role"
                                        value={editFormData.role}
                                        onChange={handleEditFormChange}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                    >
                                        <option value={USER_ROLES.CLIENT}>Клиент</option>
                                        <option value={USER_ROLES.EMPLOYEE}>Сотрудник</option>
                                        <option value={USER_ROLES.ADMIN}>Администратор</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setEditModalOpen(false)}
                                    className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-600 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                                >
                                    Отмена
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-500 transition-colors"
                                >
                                    Сохранить
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Модальное окно подтверждения удаления */}
            <ConfirmDeleteModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={() => handleDeleteUser(userToDelete?.id)}
                title="Удалить пользователя"
                message={`Вы действительно хотите удалить пользователя ${userToDelete?.email}? Это действие нельзя отменить.`}
                confirmText="Удалить"
                cancelText="Отмена"
            />
        </div>
    );
};

export default AdminPanel;
