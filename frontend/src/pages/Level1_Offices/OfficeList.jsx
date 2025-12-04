// frontend/src/pages/Level1_Offices/OfficeList.jsx
import React from 'react';

const OfficeList = () => {
    return (
        <div className="bg-white p-8 shadow-lg rounded-xl">
            <h1 className="text-2xl font-semibold text-gray-800 mb-4">Уровень 1: Почтовые отделения</h1>
            <p className="text-gray-600 mb-6">
                На этой странице будет реализован просмотр, поиск и управление списком почтовых отделений.
            </p>
            <div className="p-4 border-l-4 border-blue-500 bg-blue-50 text-blue-700 rounded-lg">
                <p>Доступно для всех аутентифицированных пользователей (Клиент, Сотрудник, Админ).</p>
            </div>
        </div>
    );
};

export default OfficeList;