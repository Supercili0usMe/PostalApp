// frontend/src/pages/Level2_Shipments/ShipmentList.jsx
import React from 'react';

const ShipmentList = () => {
    return (
        <div className="bg-white p-8 shadow-lg rounded-xl">
            <h1 className="text-2xl font-semibold text-gray-800 mb-4">Уровень 2: Отправления</h1>
            <p className="text-gray-600 mb-6">
                На этой странице будет реализован функционал для создания новых отправлений, а также просмотр и отслеживание существующих.
            </p>
            <div className="p-4 border-l-4 border-green-500 bg-green-50 text-green-700 rounded-lg">
                <p>Доступно для всех аутентифицированных пользователей (Клиент, Сотрудник, Админ).</p>
            </div>
        </div>
    );
};

export default ShipmentList;