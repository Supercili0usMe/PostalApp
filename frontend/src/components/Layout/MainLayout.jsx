import React, { useState, useMemo } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { LogOut, Home, Package, MapPin, User, Menu, X, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { PATHS, USER_ROLES } from '../../utils/constants';

// Хелпер для названия ролей
const getRoleName = (role) => {
    switch (role) {
        case USER_ROLES.CLIENT: return 'Клиент';
        case USER_ROLES.EMPLOYEE: return 'Сотрудник';
        case USER_ROLES.ADMIN: return 'Администратор';
        default: return 'Гость';
    }
};

// Конфигурация меню
const navigationItems = [
    { name: 'Обзор', href: PATHS.DASHBOARD, icon: Home, roles: [USER_ROLES.CLIENT, USER_ROLES.EMPLOYEE, USER_ROLES.ADMIN] },
    { name: 'Мои посылки', href: PATHS.SHIPMENTS, icon: Package, roles: [USER_ROLES.CLIENT] },
    { name: 'Управление посылками', href: PATHS.SHIPMENTS, icon: Package, roles: [USER_ROLES.EMPLOYEE, USER_ROLES.ADMIN] },
    { name: 'Отделения', href: PATHS.OFFICES, icon: MapPin, roles: [USER_ROLES.CLIENT, USER_ROLES.EMPLOYEE, USER_ROLES.ADMIN] },
    { name: 'Профиль', href: PATHS.PROFILE, icon: User, roles: [USER_ROLES.CLIENT, USER_ROLES.EMPLOYEE, USER_ROLES.ADMIN] },
    { name: 'Панель админа', href: PATHS.ADMIN_DASHBOARD, icon: Home, roles: [USER_ROLES.ADMIN] },
];

const Sidebar = ({ userRole, onClose }) => {
    const location = useLocation();
    
    const filteredItems = useMemo(() => 
        navigationItems.filter(item => item.roles.includes(userRole))
    , [userRole]);

    return (
        <div className="h-full flex flex-col">
            <div className="p-6">
                <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">
                    PostalApp <span className="text-sm block text-gray-500 dark:text-gray-400 font-normal">{getRoleName(userRole)}</span>
                </div>
            </div>
            <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                {filteredItems.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            to={item.href}
                            onClick={onClose}
                            className={`flex items-center p-3 rounded-xl transition duration-150 ease-in-out ${
                                isActive
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-gray-700 hover:text-indigo-600'
                            }`}
                        >
                            <item.icon className="w-5 h-5 mr-3" />
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
};

const MainLayout = () => {
    const { user, logout } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();

    // Находим название текущей страницы для заголовка
    const currentPageName = navigationItems.find(item => item.href === location.pathname)?.name || 'Postal App';

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
            {/* --- Мобильное меню --- */}
            <div className="md:hidden fixed top-0 left-0 right-0 bg-white dark:bg-gray-800 shadow-sm z-40 p-4 flex justify-between items-center">
                <span className="font-bold text-gray-700 dark:text-gray-300">{currentPageName}</span>
                <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 bg-gray-100 rounded-lg">
                    <Menu className="w-6 h-6 text-gray-600" />
                </button>
            </div>

            {/* Оверлей мобильного меню */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileMenuOpen(false)} />
                    <div className="absolute left-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-800 shadow-xl">
                        <div className="flex justify-end p-4">
                            <button onClick={() => setIsMobileMenuOpen(false)}>
                                <X className="w-6 h-6 text-gray-500" />
                            </button>
                        </div>
                        <Sidebar userRole={user?.role} onClose={() => setIsMobileMenuOpen(false)} />
                    </div>
                </div>
            )}

            {/* --- Десктоп Сайдбар --- */}
            <div className="hidden md:block w-64 bg-white dark:bg-gray-800 shadow-xl z-30 fixed inset-y-0 left-0">
                <Sidebar userRole={user?.role} />
            </div>

            {/* --- Основной контент --- */}
            <div className="flex-1 flex flex-col md:ml-64 min-h-screen pt-16 md:pt-0 transition-all duration-300">
                {/* Хедер десктопный */}
                <header className="hidden md:flex justify-between items-center p-6 bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-20">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{currentPageName}</h1>
                    <div className="flex items-center space-x-4">
                        <div className="text-right hidden lg:block">
                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{user?.fullName || user?.email}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{getRoleName(user?.role)}</div>
                        </div>
                        {/* Кнопка переключения темы */}
                        <button
                            onClick={toggleTheme}
                            className="flex items-center justify-center w-10 h-10 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            title={isDarkMode ? 'Переключить на светлую тему' : 'Переключить на темную тему'}
                        >
                            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                        <button
                            onClick={logout}
                            className="flex items-center space-x-2 px-4 py-2 bg-red-50 dark:bg-red-900 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-100 dark:hover:bg-red-800 transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Выйти</span>
                        </button>
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default MainLayout;