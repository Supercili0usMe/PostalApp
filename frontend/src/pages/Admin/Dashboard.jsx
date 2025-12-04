// frontend/src/pages/Admin/Dashboard.jsx
import React from 'react';

// Добавляем константу USER_ROLES, чтобы сделать файл автономным и избежать ошибки ReferenceError
const USER_ROLES = {
    CLIENT: 0,
    EMPLOYEE: 1,
    ADMIN: 2,
};

const AdminDashboard = () => {
    return (
        <div className="bg-white p-8 shadow-lg rounded-xl">
            <h1 className="text-2xl font-semibold text-gray-800 mb-4">Уровень 3: Админ-панель</h1>
            <p className="text-gray-600 mb-6">
                Здесь будет главный дашборд администратора с управлением пользователями, ролями и системными настройками.
            </p>
            <div className="p-4 border-l-4 border-red-500 bg-red-50 text-red-700 rounded-lg">
                {/* Теперь USER_ROLES определен */}
                <p>Доступно только для Администраторов (Роль {USER_ROLES.ADMIN}).</p>
            </div>
        </div>
    );
};

export default AdminDashboard;