/**
 * Определение числовых констант для ролей пользователей.
 * Должны соответствовать константам на бэкенде.
 */

export const USER_ROLES = {
    CLIENT: 0,
    EMPLOYEE: 1,
    ADMIN: 2
};

/**
 * Определение всех маршрутов приложения.
 */
export const PATHS = {
    // Общие
    HOME: '/',
    NOT_FOUND: '*',
    
    // Аутентификация
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',

    // Основные маршруты
    DASHBOARD: '/',
    PROFILE: '/profile',

    // Уровень 1: Почтовые отделения (Доступно всем аутентифицированным)
    OFFICES: '/offices',

    // Уровень 2: Отправления (Доступно всем аутентифицированным)
    SHIPMENTS: '/shipments',
    SHIPMENTS_BY_OFFICE: '/shipments/office/:officeId',

    // Уровень 3: Админ-панель (Доступно только Админам)
    ADMIN_DASHBOARD: '/admin/dashboard',
};

// Константы для API (пока не используется, но будет полезно)
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';