import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { USER_ROLES } from '../utils/constants';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

/**
 * Декодирует JWT токен без дополнительной библиотеки
 * @param {string} token - JWT токен
 * @returns {object|null} - Декодированные данные или null при ошибке
 */
const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    const decoded = JSON.parse(jsonPayload);

    // Проверяем, не истек ли токен
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      console.warn('JWT token has expired');
      return null;
    }

    return decoded;
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Функция для проверки и установки пользователя из токена
    const validateAndSetUser = (token) => {
        try {
            const decoded = decodeJWT(token);
            if (decoded && decoded.sub && decoded.user_id) {
                const userData = {
                    id: decoded.user_id,
                    email: decoded.sub,
                    role: decoded.role || USER_ROLES.CLIENT
                };
                setUser(userData);
                localStorage.setItem('user_data', JSON.stringify(userData));
                return true;
            } else {
                // Токен невалиден или истек
                clearAuthData();
                return false;
            }
        } catch (e) {
            console.error('Error parsing token:', e);
            clearAuthData();
            return false;
        }
    };

    // Функция для очистки данных аутентификации
    const clearAuthData = () => {
        setUser(null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
    };

    useEffect(() => {
        const storedToken = localStorage.getItem('access_token');

        if (storedToken) {
            validateAndSetUser(storedToken);
        }
        setLoading(false);
    }, []);

    const login = (token) => {
        try {
            // Декодируем токен для получения данных пользователя
            const decoded = decodeJWT(token);
            if (decoded && decoded.sub && decoded.user_id) {
                const userData = {
                    id: decoded.user_id,
                    email: decoded.sub,
                    role: decoded.role || USER_ROLES.CLIENT
                };
                setUser(userData);
                localStorage.setItem('access_token', token);
                localStorage.setItem('user_data', JSON.stringify(userData));
            } else {
                throw new Error('Invalid token');
            }
        } catch (error) {
            console.error('Login error:', error);
            throw new Error('Не удалось обработать токен авторизации');
        }
    };

    // Периодическая проверка токена на истечение
    useEffect(() => {
        if (!user) return;

        const checkTokenExpiration = () => {
            const token = localStorage.getItem('access_token');
            if (token && !decodeJWT(token)) {
                console.log('Token expired, logging out...');
                clearAuthData();
            }
        };

        // Проверяем каждые 30 секунд
        const interval = setInterval(checkTokenExpiration, 30000);

        return () => clearInterval(interval);
    }, [user]);

    // Слушаем событие logout от axios interceptor
    useEffect(() => {
        const handleLogout = () => {
            console.log('Logout triggered by API interceptor');
            clearAuthData();
        };

        window.addEventListener('auth:logout', handleLogout);

        return () => {
            window.removeEventListener('auth:logout', handleLogout);
        };
    }, []);

    const logout = () => {
        clearAuthData();
        // Редирект обрабатывается в компонентах или роутере через useEffect/Navigate
    };

    const hasAccess = (requiredRole = null) => {
        if (!user) return false;
        if (requiredRole === null) return true;
        return user.role >= requiredRole;
    };

    // Функция для обновления данных пользователя
    const updateUser = (userData) => {
        const updatedUser = { ...user, ...userData };
        setUser(updatedUser);
        localStorage.setItem('user_data', JSON.stringify(updatedUser));
    };

    // Функция для проверки валидности токена (для использования в компонентах)
    const isTokenValid = () => {
        const token = localStorage.getItem('access_token');
        return token && decodeJWT(token) !== null;
    };

    const contextValue = useMemo(() => ({
        user,
        loading,
        isAuthenticated: !!user,
        login,
        logout,
        updateUser,
        hasAccess,
        isTokenValid,
    }), [user, loading]);

    if (loading) {
        return <div className="h-screen flex items-center justify-center">Загрузка...</div>;
    }

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}; 