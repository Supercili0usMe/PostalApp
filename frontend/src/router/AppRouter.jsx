// frontend/src/router/AppRouter.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
// Удалены все проблемные импорты для создания автономного файла.

// =====================================================================
// ВСТРОЕННЫЕ ЗАВИСИМОСТИ (для устранения ошибок импорта)
// =====================================================================

// 1. Имитация Констант (из '../utils/constants')
const USER_ROLES = {
    CLIENT: 0, 
    EMPLOYEE: 1,
    ADMIN: 2,
};

const PATHS = {
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    OFFICES: '/offices',
    SHIPMENTS: '/shipments',
    ADMIN_DASHBOARD: '/admin',
    NOT_FOUND: '*', // Для маршрута 404
};

// 2. Имитация Компонентов Страниц (Placeholder Pages)

const PlaceholderPage = ({ title, role }) => (
    <div className="p-8 bg-white shadow-xl rounded-xl m-4 md:m-10">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        {role && <p className="text-xl text-green-600">Требуемая роль: {Object.keys(USER_ROLES).find(key => USER_ROLES[key] === role)}</p>}
        <p className="text-gray-500 mt-2">Это компонент-заглушка для демонстрации работы маршрутизатора.</p>
    </div>
);

const Login = () => <PlaceholderPage title="Страница входа (Auth/Login)" />;
const Register = () => <PlaceholderPage title="Страница регистрации (Auth/Register)" />;
const OfficeList = () => <PlaceholderPage title="Список отделений (Level 1)" role={USER_ROLES.CLIENT} />;
const ShipmentList = () => <PlaceholderPage title="Список отправлений (Level 2)" role={USER_ROLES.CLIENT} />;
const AdminDashboard = () => <PlaceholderPage title="Панель администратора (Admin)" role={USER_ROLES.ADMIN} />;
const NotFound = () => (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
        <h1 className="text-9xl font-extrabold text-gray-700 tracking-widest">404</h1>
        <div className="bg-red-600 px-2 text-sm rounded rotate-12 absolute text-white">
            Страница не найдена
        </div>
        <p className="mt-5 text-gray-600">Извините, мы не можем найти эту страницу.</p>
        <a href={PATHS.HOME} className="mt-6 inline-block px-6 py-3 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition duration-150 shadow-md">
            На главную
        </a>
    </div>
);

// 3. Имитация Оберток

// Mock-реализация AuthContext для useAuth
const mockAuth = {
    // Имитация данных пользователя (Админ, для успешного прохождения PrivateRoute)
    user: { 
        role: USER_ROLES.ADMIN, // Установим максимальную роль, чтобы пройти все проверки
        isLoggedIn: true 
    }, 
    // В реальном приложении здесь был бы login, logout и т.д.
};

const useAuth = () => mockAuth;

const PrivateRoute = ({ requiredRole }) => {
    const { user } = useAuth();
    
    // В реальном приложении здесь будет логика перенаправления, 
    // но для mock-реализации просто проверяем роль и отображаем содержимое или ошибку.
    if (!user || !user.isLoggedIn || user.role < requiredRole) {
        return (
            <div className="p-8 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 m-4 md:m-10 rounded-lg">
                <p className="font-bold">Доступ запрещен</p>
                <p>Требуемая роль: {Object.keys(USER_ROLES).find(key => USER_ROLES[key] === requiredRole)}</p>
                <p className="text-sm">Текущая mock-роль: {Object.keys(USER_ROLES).find(key => USER_ROLES[key] === user.role)}</p>
            </div>
        );
    }

    // Если аутентифицирован и имеет достаточную роль, рендерим вложенные маршруты
    return <Outlet />;
};

const MainLayout = ({ children }) => (
    <div className="min-h-screen bg-gray-50 font-sans">
        {/* Имитация навигационной панели */}
        <header className="bg-gray-800 text-white shadow-lg p-4">
            <nav className="flex space-x-4 max-w-7xl mx-auto">
                <h1 className="font-bold text-xl mr-6">Postal App Mock</h1>
                <a href={PATHS.HOME} className="hover:text-indigo-400 transition">Главная</a>
                <a href={PATHS.OFFICES} className="hover:text-indigo-400 transition">Отделения</a>
                <a href={PATHS.SHIPMENTS} className="hover:text-indigo-400 transition">Отправления</a>
                <a href={PATHS.ADMIN_DASHBOARD} className="hover:text-indigo-400 transition">Админ-панель</a>
                <a href={PATHS.LOGIN} className="hover:text-red-400 transition ml-auto">Выход (Mock)</a>
            </nav>
        </header>
        {/* Контент страницы */}
        <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            {children}
        </main>
        {/* Имитация футера */}
        <footer className="mt-12 p-4 text-center text-gray-400 text-sm border-t">
            © 2025 Postal App Mockup
        </footer>
    </div>
);

// =====================================================================
// ОСНОВНОЙ КОМПОНЕНТ
// =====================================================================

const AppRouter = () => {
    // Оборачиваем в BrowserRouter для корректной работы маршрутов
    return (
        <BrowserRouter>
            <MainLayout>
                <Routes>
                    {/* -------------------------------------------------- */}
                    {/* 1. Публичные маршруты (Аутентификация)             */}
                    {/* -------------------------------------------------- */}
                    <Route path={PATHS.LOGIN} element={<Login />} />
                    <Route path={PATHS.REGISTER} element={<Register />} />
                    
                    {/* Маршрут по умолчанию - перенаправляем на список отправлений, если аутентифицирован */}
                    <Route path={PATHS.HOME} element={<OfficeList />} />

                    {/* -------------------------------------------------- */}
                    {/* 2. Защищенные маршруты (Только Аутентифицированные) */}
                    {/* -------------------------------------------------- */}
                    <Route element={<PrivateRoute requiredRole={USER_ROLES.CLIENT} />}>
                        {/* Уровень 1: Отделения. Доступно всем (Клиент, Сотрудник, Админ) */}
                        <Route path={PATHS.OFFICES} element={<OfficeList />} />
                        
                        {/* Уровень 2: Отправления. Доступно всем (Клиент, Сотрудник, Админ) */}
                        <Route path={PATHS.SHIPMENTS} element={<ShipmentList />} />
                    </Route>

                    {/* -------------------------------------------------- */}
                    {/* 3. Защищенные маршруты (Только Администратор)       */}
                    {/* -------------------------------------------------- */}
                    <Route element={<PrivateRoute requiredRole={USER_ROLES.ADMIN} />}>
                        <Route path={PATHS.ADMIN_DASHBOARD} element={<AdminDashboard />} />
                    </Route>

                    {/* -------------------------------------------------- */}
                    {/* 4. Обработка 404 (Все остальные маршруты)           */}
                    {/* -------------------------------------------------- */}
                    <Route path={PATHS.NOT_FOUND} element={<NotFound />} />

                </Routes>
            </MainLayout>
        </BrowserRouter>
    );
};

export default AppRouter;