// frontend/src/components/Layout/MainLayout.jsx
import React, { useState, useCallback, useMemo } from 'react';
// Имитируем Link, поскольку react-router-dom не импортируется в один файл
const Link = ({ to, children, className }) => (
    <a href="#" onClick={(e) => { e.preventDefault(); console.log(`Navigating to: ${to}`); }} className={className}>
        {children}
    </a>
);

// =====================================================================
// 1. ВСТРОЕННЫЕ ЗАВИСИМОСТИ (для автономности и устранения ошибок импорта)
// =====================================================================

// Имитация констант, которые ранее импортировались из '../../utils/constants'
const USER_ROLES = {
    CLIENT: 'Клиент', 
    EMPLOYEE: 'Сотрудник',
    ADMIN: 'Админ',
};

const PATHS = {
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    OFFICES: '/offices',
    SHIPMENTS: '/shipments',
    ADMIN_DASHBOARD: '/admin',
};

// Имитация хука useAuth, который ранее импортировался из '../../context/AuthContext'
const useAuth = () => {
    // Начальное состояние: авторизован как Клиент для демонстрации
    const [user, setUser] = useState({ 
        email: 'test.user@example.com', 
        role: USER_ROLES.CLIENT, 
    });
    const [isAuthenticated, setIsAuthenticated] = useState(true);

    const logout = useCallback(() => {
        // Имитация выхода из системы
        setUser(null);
        setIsAuthenticated(false);
    }, []);
    
    // Функция для имитации смены роли (для тестирования навигации)
    const loginAs = useCallback((role, email) => {
        setUser({ email, role });
        setIsAuthenticated(true);
    }, []);

    return { user, isAuthenticated, logout, loginAs, USER_ROLES };
};

// =====================================================================
// 2. КОМПОНЕНТЫ
// =====================================================================

// Компонент для навигационных ссылок
const NavLink = ({ to, children }) => (
    <Link 
        to={to} 
        className="text-white hover:text-blue-200 transition-colors px-3 py-2 rounded-md text-sm font-medium"
    >
        {children}
    </Link>
);

// Компонент для имитации входа (выбора роли)
const RoleSelector = ({ loginAs }) => {
    const roles = useMemo(() => [
        { name: USER_ROLES.CLIENT, email: 'client@app.com' },
        { name: USER_ROLES.EMPLOYEE, email: 'employee@app.com' },
        { name: USER_ROLES.ADMIN, email: 'admin@app.com' },
    ], []);

    return (
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 p-2 bg-gray-700 rounded-lg">
            {roles.map(role => (
                <button
                    key={role.name}
                    onClick={() => loginAs(role.name, role.email)}
                    className="bg-indigo-500 hover:bg-indigo-600 text-white text-xs py-1 px-2 rounded-md transition-colors whitespace-nowrap"
                >
                    Войти как {role.name}
                </button>
            ))}
        </div>
    );
};


const MainLayout = ({ children }) => {
    // Используем встроенный хук useAuth и его функции
    const { isAuthenticated, user, logout, loginAs, USER_ROLES } = useAuth();
    
    // Определение ролей для удобства
    const userRoleName = user?.role;
    const isAdmin = userRoleName === USER_ROLES.ADMIN;
    
    return (
        <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
            {/* Навигационная панель */}
            <header className="bg-gray-800 shadow-xl sticky top-0 z-50">
                <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20"> {/* Увеличил высоту для лучшего вида */}
                        <div className="flex items-center">
                            <Link to={PATHS.HOME} className="text-2xl font-extrabold text-white tracking-wider">
                                POSTAL-APP
                            </Link>
                            
                            {/* Основные ссылки навигации (Десктоп) */}
                            {isAuthenticated && (
                                <div className="hidden md:block ml-10 flex items-baseline space-x-4">
                                    <NavLink to={PATHS.OFFICES}>Отделения</NavLink>

                                    {/* Навигация для Отправлений в зависимости от роли */}
                                    {userRoleName === USER_ROLES.CLIENT ? (
                                        <NavLink to={PATHS.SHIPMENTS}>Мои Отправления</NavLink>
                                    ) : (
                                        <NavLink to={PATHS.SHIPMENTS}>Управление Отправлениями</NavLink>
                                    )}
                                    
                                    {/* Ссылка только для админа */}
                                    {isAdmin && (
                                        <NavLink to={PATHS.ADMIN_DASHBOARD}>Админ-панель</NavLink>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Ссылки Аутентификации / Профиль */}
                        <div className="flex items-center space-x-4">
                            {isAuthenticated ? (
                                <>
                                    <span className="text-sm text-gray-300 hidden lg:inline font-light">
                                        {user.email} (Роль: {userRoleName})
                                    </span>
                                    <button
                                        onClick={logout}
                                        className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-xl transition-all text-sm shadow-md"
                                    >
                                        Выход
                                    </button>
                                </>
                            ) : (
                                <RoleSelector loginAs={loginAs} /> // Показываем селектор ролей, если не авторизован
                            )}
                        </div>
                    </div>
                    
                    {/* Мобильная навигация */}
                    {isAuthenticated && (
                        <div className="md:hidden pt-2 pb-3 space-y-1">
                            <NavLink to={PATHS.OFFICES}>Отделения</NavLink>
                            {userRoleName === USER_ROLES.CLIENT ? (
                                <NavLink to={PATHS.SHIPMENTS}>Мои Отправления</NavLink>
                            ) : (
                                <NavLink to={PATHS.SHIPMENTS}>Управление Отправлениями</NavLink>
                            )}
                            {isAdmin && (
                                <NavLink to={PATHS.ADMIN_DASHBOARD}>Админ-панель</NavLink>
                            )}
                        </div>
                    )}
                </nav>
            </header>

            {/* Основное содержимое */}
            <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
                {/* Этот блок 'children' предназначен для вставки содержимого конкретной страницы 
                   (например, Dashboard, Shipments, Offices), которое будет разработано позже. 
                   Для демонстрации макета мы используем здесь простой текст.
                */}
                <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl border border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Содержимое Страницы</h2>
                    {children ? children : (
                        <p className="text-gray-600">
                            Здесь будет отображаться контент текущей страницы приложения. 
                            Текущая роль: <span className="font-semibold text-indigo-600">{userRoleName}</span>.
                            Используйте кнопки вверху справа, чтобы переключить роль и проверить навигацию.
                        </p>
                    )}
                </div>
            </main>

            {/* Футер */}
            <footer className="bg-gray-100 border-t border-gray-200 p-4 text-center text-sm text-gray-600 mt-auto">
                &copy; {new Date().getFullYear()} POSTAL-APP. Все права защищены.
            </footer>
        </div>
    );
};

export default MainLayout;