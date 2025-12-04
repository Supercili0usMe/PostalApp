import React from "react";
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import { PATHS, USER_ROLES } from "../utils/constants";

/**
 * Компонент-обертка для защищенных маршрутов.
 * @param {object} props
 * @param {number | null} [props.requiredRole] - Минимальная требуемая роль.
 * Если null - требуется только аутентификация.
 * Renders the children if the user is authenticated and meets the required role.
 * Otherwise, redirects to the login page or Not Found/Forbidden page.
 */
const PrivateRoute = ({ children, requiredRole = null }) => {
    const { isAuthenticated, user, hasAccess, loading, isTokenValid } = useAuth();

    // 1. Показываем загрузку пока проверяем аутентификацию
    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Проверка доступа...</p>
                </div>
            </div>
        );
    }

    // 2. Проверка аутентификации и валидности токена
    if (!isAuthenticated || !isTokenValid()) {
        // Не аутентифицирован или токен невалиден/истек -> на страницу входа
        return <Navigate to={PATHS.LOGIN} replace />;
    }

    // 3. Проверка прав доступа (роли)
    if (requiredRole !== null && !hasAccess(requiredRole)) {
        // Аутентифицирован, но нет прав.
        // Перенаправляем либо на 404, либо на главную, либо на сообщение о доступе.
        // Для простоты пока используем 404.
        console.warn(`User ${user.email} (Role: ${user.role}) attempted to access a route requiring Role: ${requiredRole}.`);
        return <Navigate to={PATHS.NOT_FOUND} replace />;
    }

    // Все проверки пройдены -> отображаем вложенные маршруты
    return children || <Outlet />;
};

export default PrivateRoute;