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
    const { isAuthenticated, user, hasAccess } = useAuth();

    // 1. Проверка аутентификации
    if (!isAuthenticated) {
        // Не аутентифицирован -> на страницу входа
        return <Navigate to={PATHS.LOGIN} replace />;
    }

    // 2. Проверка прав доступа (роли)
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