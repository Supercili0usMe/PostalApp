import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Save, Edit, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../utils/constants';
import { updateCurrentUser, getCurrentUser } from '../../api/users';
import { updateUser } from '../../api/admin';

const Profile = () => {
    const { user, updateUser: updateAuthUser } = useAuth();
    const [currentUser, setCurrentUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const [formData, setFormData] = useState({
        email: '',
        full_name: '',
        password: '',
        confirmPassword: '',
        role: 0
    });

    // Загрузка данных текущего пользователя
    useEffect(() => {
        const loadUserData = async () => {
            try {
                setLoading(true);
                const userData = await getCurrentUser();
                setCurrentUser(userData);
                setFormData({
                    email: userData.email || '',
                    full_name: userData.full_name || '',
                    password: '',
                    confirmPassword: '',
                    role: userData.role || 0
                });
            } catch (err) {
                console.error('Failed to load user data:', err);
                setError('Не удалось загрузить данные профиля');
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            loadUserData();
        }
    }, [user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const validateForm = () => {
        if (!formData.email.trim()) {
            setError('Email обязателен');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Некорректный формат email');
            return false;
        }

        if (formData.password && formData.password.length < 8) {
            setError('Пароль должен содержать минимум 8 символов');
            return false;
        }

        if (formData.password && formData.password !== formData.confirmPassword) {
            setError('Пароли не совпадают');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            const updateData = {
                email: formData.email,
                full_name: formData.full_name || null
            };

            if (formData.password) {
                updateData.password = formData.password;
            }

            // Если пользователь админ и изменил роль, обновляем через админский API
            if (currentUser?.role === USER_ROLES.ADMIN && formData.role !== currentUser.role) {
                const userId = parseInt(currentUser.id);
                if (isNaN(userId)) {
                    throw new Error('Некорректный ID пользователя');
                }
                await updateUser(userId, { ...updateData, role: formData.role });
            } else {
                await updateCurrentUser(updateData);
            }

            // Обновляем данные в контексте аутентификации
            updateAuthUser({
                email: formData.email,
                full_name: formData.full_name,
                role: currentUser?.role === USER_ROLES.ADMIN ? formData.role : currentUser?.role
            });

            // Обновляем локальные данные пользователя
            setCurrentUser(prev => ({
                ...prev,
                email: formData.email,
                full_name: formData.full_name,
                role: currentUser?.role === USER_ROLES.ADMIN ? formData.role : currentUser?.role
            }));

            setSuccess('Профиль успешно обновлен');
            setIsEditing(false);
            setFormData(prev => ({
                ...prev,
                password: '',
                confirmPassword: ''
            }));

        } catch (err) {
            console.error('Update profile error:', err);
            setError(err.response?.data?.detail || 'Ошибка при обновлении профиля');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            email: currentUser?.email || '',
            full_name: currentUser?.full_name || '',
            password: '',
            confirmPassword: '',
            role: currentUser?.role || 0
        });
        setIsEditing(false);
        setError(null);
        setSuccess(null);
    };

    const getRoleName = (role) => {
        switch (role) {
            case USER_ROLES.CLIENT: return 'Клиент';
            case USER_ROLES.EMPLOYEE: return 'Сотрудник';
            case USER_ROLES.ADMIN: return 'Администратор';
            default: return 'Неизвестно';
        }
    };

    if (!user || !currentUser) {
        return (
            <div className="flex items-center justify-center min-h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Загрузка профиля...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Заголовок */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="p-3 bg-indigo-100 rounded-full">
                            <User className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Профиль пользователя</h1>
                            <p className="text-gray-500">{getRoleName(currentUser?.role || 0)}</p>
                        </div>
                    </div>
                    {!isEditing && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-500 transition-colors"
                        >
                            <Edit className="w-4 h-4" />
                            <span>Редактировать</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Сообщения об ошибках и успехе */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {success && (
                <div className="bg-green-50 dark:bg-green-900 border border-green-200 dark:border-green-700 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg">
                    {success}
                </div>
            )}

            {/* Форма профиля */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Email
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-50 dark:disabled:bg-gray-700 disabled:text-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                placeholder="your@email.com"
                            />
                        </div>
                    </div>

                    {/* Полное имя */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Полное имя
                        </label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-50 dark:disabled:bg-gray-700 disabled:text-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                placeholder="Иванов Иван Иванович"
                            />
                        </div>
                    </div>

                    {/* Роль пользователя (только для админов при редактировании) */}
                    {isEditing && currentUser?.role === USER_ROLES.ADMIN && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Роль пользователя
                            </label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                            >
                                <option value={USER_ROLES.CLIENT}>Клиент</option>
                                <option value={USER_ROLES.EMPLOYEE}>Сотрудник</option>
                                <option value={USER_ROLES.ADMIN}>Администратор</option>
                            </select>
                        </div>
                    )}

                    {/* Пароль */}
                    {isEditing && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Новый пароль (оставьте пустым, если не хотите менять)
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                        placeholder="Минимум 8 символов"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Подтверждение пароля
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleInputChange}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                        placeholder="Повторите пароль"
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    {/* Кнопки действий */}
                    {isEditing && (
                        <div className="flex space-x-4 pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex items-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <Save className="w-4 h-4" />
                                <span>{loading ? 'Сохранение...' : 'Сохранить'}</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="flex items-center space-x-2 px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                            >
                                <X className="w-4 h-4" />
                                <span>Отмена</span>
                            </button>
                        </div>
                    )}
                </form>
            </div>

            {/* Информация о пользователе */}
            {!isEditing && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Информация об аккаунте</h2>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500 dark:text-gray-400">ID пользователя:</span>
                            <span className="font-mono text-gray-900 dark:text-gray-100">{currentUser?.id}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500 dark:text-gray-400">Дата регистрации:</span>
                            <span className="text-gray-900 dark:text-gray-100">
                                {currentUser?.created_at ? new Date(currentUser.created_at).toLocaleDateString('ru-RU') : 'Не указано'}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500 dark:text-gray-400">Статус аккаунта:</span>
                            <span className={`font-medium ${currentUser?.is_active ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                {currentUser?.is_active ? 'Активен' : 'Неактивен'}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
