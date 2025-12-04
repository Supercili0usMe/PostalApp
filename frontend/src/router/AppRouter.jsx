import React, { useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PATHS, USER_ROLES } from '../utils/constants';

// Layouts
import MainLayout from '../components/Layout/MainLayout';

// Pages
import Login from '../pages/Auth/Login';
import Register from '../pages/Auth/Register';
import OfficeList from '../pages/Level1_Offices/OfficeList';
import ShipmentList from '../pages/Level2_Shipments/ShipmentList';
import AdminDashboard from '../pages/Admin/Dashboard';
import NotFound from '../pages/NotFound';

// Wrappers
import PrivateRoute from './PrivateRoute';

// Заглушка для Профиля (если файла нет)
const Profile = () => <div className="p-8 bg-white rounded-xl shadow"><h1>Профиль пользователя</h1></div>;

const Dashboard = AdminDashboard;

const AppRouter = () => {
    const { isAuthenticated, loading } = useAuth();
    const navigate = useNavigate();

    // Обработка автоматического logout
    useEffect(() => {
        const handleAuthLogout = () => {
            // Если пользователь был аутентифицирован и logout произошел автоматически
            if (isAuthenticated) {
                navigate(PATHS.LOGIN, { replace: true });
            }
        };

        window.addEventListener('auth:logout', handleAuthLogout);

        return () => {
            window.removeEventListener('auth:logout', handleAuthLogout);
        };
    }, [isAuthenticated, navigate]);

    // Не рендерим роуты пока загружается аутентификация
    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Загрузка приложения...</p>
                </div>
            </div>
        );
    }

    return (
        <Routes>
            {/* Публичные маршруты */}
            <Route path={PATHS.LOGIN} element={<Login />} />
            <Route path={PATHS.REGISTER} element={<Register />} />

            {/* Защищенные маршруты с Layout */}
            <Route path="/" element={
                <PrivateRoute>
                    <MainLayout />
                </PrivateRoute>
            }>
                <Route index element={<Dashboard />} />
                <Route path="offices" element={<OfficeList />} />
                <Route path="shipments" element={<ShipmentList />} />
                <Route path="shipments/office/:officeId" element={<ShipmentList />} />
                <Route path="profile" element={<Profile />} />

                <Route path="admin/dashboard" element={
                    <PrivateRoute requiredRole={USER_ROLES.ADMIN}>
                        <AdminDashboard />
                    </PrivateRoute>
                } />

                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
};

export default AppRouter;