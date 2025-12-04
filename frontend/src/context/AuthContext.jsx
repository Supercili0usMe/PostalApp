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

    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('access_token');

        if (storedToken) {
            try {
                // Декодируем токен для получения данных пользователя
                const decoded = decodeJWT(storedToken);
                if (decoded && decoded.sub && decoded.user_id) {
                    const userData = {
                        id: decoded.user_id,
                        email: decoded.sub,
                        role: decoded.role || USER_ROLES.CLIENT
                    };
                    setUser(userData);
                    localStorage.setItem('user_data', JSON.stringify(userData));
                } else {
                    // Токен невалиден
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('user_data');
                }
            } catch (e) {
                console.error('Error parsing stored token:', e);
                localStorage.removeItem('access_token');
                localStorage.removeItem('user_data');
            }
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

    const logout = () => {
        setUser(null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
        // Редирект обрабатывается в компонентах или роутере через useEffect/Navigate
    };

    const hasAccess = (requiredRole = null) => {
        if (!user) return false;
        if (requiredRole === null) return true;
        return user.role >= requiredRole;
    };

    const contextValue = useMemo(() => ({
        user,
        loading,
        isAuthenticated: !!user,
        login,
        logout,
        hasAccess,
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