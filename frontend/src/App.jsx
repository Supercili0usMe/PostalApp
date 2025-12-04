import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { LogOut, Home, Package, MapPin, User, Menu, X, ChevronRight } from 'lucide-react';

// =====================================================================
// 1. КОНСТАНТЫ И КОНТЕКСТ (ВСТРОЕННЫЕ ДЛЯ АВТОНОМНОСТИ)
// =====================================================================

// Имитация констант, которые ранее импортировались из '../../utils/constants'
const USER_ROLES = {
    CLIENT: 0,
    EMPLOYEE: 1,
    ADMIN: 2,
};

const PATHS = {
    DASHBOARD: 'dashboard',
    SHIPMENTS: 'shipments',
    OFFICES: 'offices',
    PROFILE: 'profile',
    ADMIN: 'admin',
};

// Имитация хука useAuth, который ранее импортировался из '../../context/AuthContext'
const useAuth = () => {
    // Начальное состояние пользователя (по умолчанию - Клиент)
    const [user, setUser] = useState({
        id: 'user-123',
        email: 'client@example.com',
        role: USER_ROLES.CLIENT,
        fullName: 'Тестовый Клиент',
    });
    const [isAuthenticated, setIsAuthenticated] = useState(true);

    const login = useCallback((role, fullName = 'Тестовый Пользователь') => {
        setUser(prev => ({ ...prev, role, fullName }));
        setIsAuthenticated(true);
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setIsAuthenticated(false);
    }, []);

    return { user, isAuthenticated, login, logout, USER_ROLES };
};

const getRoleName = (role) => {
    switch (role) {
        case USER_ROLES.CLIENT: return 'Клиент';
        case USER_ROLES.EMPLOYEE: return 'Сотрудник';
        case USER_ROLES.ADMIN: return 'Администратор';
        default: return 'Гость';
    }
};

// =====================================================================
// 2. КОМПОНЕНТЫ И ЛОГИКА НАВИГАЦИИ
// =====================================================================

// Основные элементы навигации
const navigationItems = [
    { name: 'Обзор', href: PATHS.DASHBOARD, icon: Home, roles: [USER_ROLES.CLIENT, USER_ROLES.EMPLOYEE, USER_ROLES.ADMIN] },
    { name: 'Мои Отправления', href: PATHS.SHIPMENTS, icon: Package, roles: [USER_ROLES.CLIENT] },
    { name: 'Отделения', href: PATHS.OFFICES, icon: MapPin, roles: [USER_ROLES.CLIENT, USER_ROLES.EMPLOYEE, USER_ROLES.ADMIN] },
    { name: 'Профиль', href: PATHS.PROFILE, icon: User, roles: [USER_ROLES.CLIENT, USER_ROLES.EMPLOYEE, USER_ROLES.ADMIN] },
    { name: 'Панель Админа', href: PATHS.ADMIN, icon: Home, roles: [USER_ROLES.ADMIN] },
];

const Sidebar = ({ currentPath, setPath, userRole }) => {
    const [isOpen, setIsOpen] = useState(false);

    const filteredItems = useMemo(() => 
        navigationItems.filter(item => item.roles.includes(userRole))
    , [userRole]);

    const handleLinkClick = (path) => {
        setPath(path);
        setIsOpen(false);
    };

    return (
        <>
            {/* Мобильная кнопка меню */}
            <div className="md:hidden p-4 bg-white shadow-lg fixed top-0 left-0 right-0 z-40 flex justify-between items-center">
                <button onClick={() => setIsOpen(true)} className="p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 transition">
                    <Menu className="w-6 h-6 text-indigo-700" />
                </button>
                <div className="text-lg font-semibold text-indigo-700">Панель Управления</div>
            </div>

            {/* Боковая панель (Мобильная) */}
            {isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 md:hidden" onClick={() => setIsOpen(false)}>
                    <div className="bg-white w-64 h-full p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end mb-8">
                            <button onClick={() => setIsOpen(false)} className="p-2 rounded-full hover:bg-gray-100">
                                <X className="w-6 h-6 text-gray-500" />
                            </button>
                        </div>
                        <nav className="space-y-2">
                            {filteredItems.map((item) => (
                                <button
                                    key={item.name}
                                    onClick={() => handleLinkClick(item.href)}
                                    className={`w-full flex items-center p-3 rounded-xl transition duration-150 ease-in-out ${
                                        currentPath === item.href
                                            ? 'bg-indigo-600 text-white shadow-lg'
                                            : 'text-gray-700 hover:bg-indigo-50 hover:text-indigo-600'
                                    }`}
                                >
                                    <item.icon className="w-5 h-5 mr-3" />
                                    <span className="font-medium">{item.name}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>
            )}

            {/* Боковая панель (Десктоп) */}
            <div className="hidden md:block w-64 bg-white h-screen fixed top-0 left-0 shadow-xl p-6 z-30">
                <div className="text-2xl font-bold text-indigo-700 mb-10">
                    PostalApp <span className="text-sm block text-gray-500">{getRoleName(userRole)}</span>
                </div>
                <nav className="space-y-2">
                    {filteredItems.map((item) => (
                        <button
                            key={item.name}
                            onClick={() => setPath(item.href)}
                            className={`w-full flex items-center p-3 rounded-xl transition duration-150 ease-in-out ${
                                currentPath === item.href
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : 'text-gray-700 hover:bg-indigo-50 hover:text-indigo-600'
                            }`}
                        >
                            <item.icon className="w-5 h-5 mr-3" />
                            <span className="font-medium">{item.name}</span>
                        </button>
                    ))}
                </nav>
            </div>
        </>
    );
};

// =====================================================================
// 3. КОМПОНЕНТЫ СТРАНИЦ
// =====================================================================

const Card = ({ title, value, icon: Icon, colorClass }) => (
    <div className={`bg-white p-6 rounded-2xl shadow-lg border-l-4 ${colorClass}`}>
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
                <p className="text-3xl font-extrabold text-gray-900 mt-1">{value}</p>
            </div>
            <div className="p-3 bg-indigo-100 rounded-full">
                <Icon className="w-6 h-6 text-indigo-600" />
            </div>
        </div>
    </div>
);

const DashboardContent = ({ user }) => {
    const roleName = getRoleName(user.role);
    
    // Мок-данные
    const cardData = [
        { title: 'Отправлено', value: 14, icon: Package, colorClass: 'border-indigo-500' },
        { title: 'В пути', value: 3, icon: ChevronRight, colorClass: 'border-yellow-500' },
        { title: 'Готово к выдаче', value: 1, icon: MapPin, colorClass: 'border-green-500' },
    ];

    if (user.role !== USER_ROLES.CLIENT) {
        cardData[0].title = 'Обработано';
        cardData[0].value = 256;
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-extrabold text-gray-800">
                Добро пожаловать, {user.fullName}!
            </h1>
            <p className="text-lg text-gray-600">
                Ваша роль: <span className="font-semibold text-indigo-600">{roleName}</span>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {cardData.map((data, index) => (
                    <Card key={index} {...data} />
                ))}
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                    Последние Обновления
                </h2>
                <ul className="space-y-3 text-gray-600">
                    <li><span className="font-mono text-sm text-gray-500 mr-2">#TRK98765</span> Отправление прибыло в Отделение 123.</li>
                    <li><span className="font-mono text-sm text-gray-500 mr-2">#TRK12345</span> Статус изменен: В пути.</li>
                    <li><span className="font-mono text-sm text-gray-500 mr-2">#TRK54321</span> Доставлено Получателю.</li>
                </ul>
            </div>
        </div>
    );
};

// Компонент для страниц-заглушек
const PlaceholderContent = ({ title }) => (
    <div className="flex flex-col items-center justify-center h-full min-h-[500px] bg-white p-10 rounded-2xl shadow-lg">
        <MapPin className="w-16 h-16 text-indigo-400 mb-4" />
        <h1 className="text-3xl font-extrabold text-gray-800 mb-2">{title}</h1>
        <p className="text-lg text-gray-600 text-center">
            {title} будет разработан на следующем шаге.
        </p>
    </div>
);

// =====================================================================
// 4. ГЛАВНЫЙ КОМПОНЕНТ ПРИЛОЖЕНИЯ
// =====================================================================

const App = () => {
    const { user, isAuthenticated, logout, login, USER_ROLES } = useAuth();
    const [currentPath, setCurrentPath] = useState(PATHS.DASHBOARD);
    const [isRoleSelectionOpen, setIsRoleSelectionOpen] = useState(false);

    // Взаимодействие с маршрутизатором (имитация)
    const renderContent = () => {
        if (!isAuthenticated) {
            return <p className="text-center text-red-500 mt-20">Пользователь не авторизован.</p>;
        }
        
        // Проверка ролей для доступа к Административной панели
        if (currentPath === PATHS.ADMIN && user.role !== USER_ROLES.ADMIN) {
             return <PlaceholderContent title="Доступ запрещен" />;
        }
        
        switch (currentPath) {
            case PATHS.DASHBOARD:
                return <DashboardContent user={user} />;
            case PATHS.SHIPMENTS:
                return <PlaceholderContent title="Управление Отправлениями" />;
            case PATHS.OFFICES:
                return <PlaceholderContent title="Почтовые Отделения" />;
            case PATHS.PROFILE:
                return <PlaceholderContent title="Настройки Профиля" />;
            case PATHS.ADMIN:
                return <PlaceholderContent title="Административная Панель" />;
            default:
                return <DashboardContent user={user} />;
        }
    };

    if (!isAuthenticated) {
        return (
             <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
                <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md text-center">
                    <h1 className="text-2xl font-bold text-indigo-700 mb-6">Вход в PostalApp</h1>
                    <p className="text-gray-600 mb-6">Выберите роль для имитации входа:</p>
                    <div className="space-y-4">
                        <button onClick={() => login(USER_ROLES.CLIENT, 'Иван Клиентов')} className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
                            Войти как Клиент
                        </button>
                        <button onClick={() => login(USER_ROLES.EMPLOYEE, 'Мария Сотрудник')} className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition">
                            Войти как Сотрудник
                        </button>
                        <button onClick={() => login(USER_ROLES.ADMIN, 'Петр Администратор')} className="w-full bg-red-600 text-white p-3 rounded-lg font-semibold hover:bg-red-700 transition">
                            Войти как Администратор
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Боковая панель */}
            <Sidebar currentPath={currentPath} setPath={setCurrentPath} userRole={user.role} />

            {/* Основное содержимое */}
            <div className="flex-1 md:ml-64 pt-20 md:pt-0"> {/* pt-20 компенсирует высоту мобильной навигации */}
                <header className="hidden md:flex justify-between items-center p-6 bg-white shadow sticky top-0 z-20">
                    <div className="text-xl font-semibold text-gray-700">
                        {navigationItems.find(item => item.href === currentPath)?.name || 'Обзор'}
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-gray-600 font-medium hidden lg:inline">{user.fullName} ({getRoleName(user.role)})</span>
                        <button 
                            onClick={logout} 
                            className="flex items-center bg-red-100 text-red-700 hover:bg-red-200 p-2 rounded-xl transition duration-150"
                            title="Выход"
                        >
                            <LogOut className="w-5 h-5 mr-2" />
                            <span className="hidden sm:inline">Выход</span>
                        </button>
                    </div>
                </header>

                <main className="p-4 md:p-8">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default App;