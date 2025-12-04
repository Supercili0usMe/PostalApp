import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { USER_ROLES, PATHS } from '../utils/constants';

// Создание контекста
const AuthContext = createContext();

// Хук для использования контекста
export const useAuth = () => {
    return useContext(AuthContext);
};

// Компонент провайдера
export const AuthProvider = ({ children }) => {
    // user: { id: number, email: string, role: number } | null
    const [user, setUser] = useState(null); 
    const [loading, setLoading] = useState(true);

    // Временная заглушка для имитации загрузки пользователя из локального хранилища/токена
    useEffect(() => {
        const storedToken = localStorage.getItem('access_token');
        const storedUser = localStorage.getItem('user_data');
        
        if (storedToken && storedUser) {
            try {
                // В реальном приложении здесь будет валидация токена на бэкенде
                const userData = JSON.parse(storedUser);
                setUser(userData);
            } catch (e) {
                // Если данные повреждены, очищаем их
                localStorage.removeItem('access_token');
                localStorage.removeItem('user_data');
                console.error("Ошибка парсинга пользовательских данных:", e);
            }
        }
        setLoading(false);
    }, []);

    // Функция входа
    const login = (userData, token) => {
        // userData должен содержать id, email и role
        setUser(userData);
        localStorage.setItem('access_token', token);
        localStorage.setItem('user_data', JSON.stringify(userData));
    };

    // Функция выхода
    const logout = () => {
        setUser(null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
        // В реальном приложении, возможно, потребуется перенаправление
    };

    /**
     * Проверка доступа к маршруту
     * @param {number} requiredRole - Минимальная требуемая роль (или null, если роль не важна, но нужна аутентификация)
     * @returns {boolean} - true, если доступ разрешен
     */
    const hasAccess = (requiredRole = null) => {
        if (!user) {
            return false; // Не аутентифицирован
        }
        if (requiredRole === null) {
            return true; // Аутентифицирован, роль не важна
        }
        // Проверка ролей: (Админ - 2, Сотрудник - 1, Клиент - 0)
        return user.role >= requiredRole;
    };
    
    // Мемоизированное значение контекста
    const contextValue = useMemo(() => ({
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === USER_ROLES.ADMIN,
        isEmployee: user?.role >= USER_ROLES.EMPLOYEE,
        login,
        logout,
        hasAccess,
    }), [user, loading]);

    if (loading) {
        // Простой лоадер пока идет первичная проверка токена
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <span className="text-xl text-gray-700">Загрузка...</span>
            </div>
        );
    }

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};