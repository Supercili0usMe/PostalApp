import React from 'react';
import { Package, MapPin, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../utils/constants';

const Card = ({ title, value, icon: Icon, colorClass }) => (
    <div className={`bg-white p-6 rounded-2xl shadow-sm border-l-4 ${colorClass}`}>
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
                <p className="text-3xl font-extrabold text-gray-900 mt-1">{value}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-full">
                <Icon className="w-6 h-6 text-gray-400" />
            </div>
        </div>
    </div>
);

const Dashboard = () => {
    const { user } = useAuth();
    
    const cardData = [
        { title: 'Активные посылки', value: 14, icon: Package, colorClass: 'border-indigo-500' },
        { title: 'В пути', value: 3, icon: ChevronRight, colorClass: 'border-yellow-500' },
        { title: 'Ожидают выдачи', value: 1, icon: MapPin, colorClass: 'border-green-500' },
    ];

    if (user.role !== USER_ROLES.CLIENT) {
        cardData.unshift({ title: 'Обработано за сегодня', value: 42, icon: Package, colorClass: 'border-blue-500' });
    }

    return (
        <div className="space-y-8">
            {/* Статистика */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {cardData.map((data, index) => (
                    <Card key={index} {...data} />
                ))}
            </div>

            {/* Пример контента */}
            <div className="bg-white p-6 rounded-2xl shadow-sm">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Последние события</h2>
                <div className="space-y-4">
                    <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                        <span className="text-gray-600 text-sm">Посылка <span className="font-mono font-bold">#TRK987</span> прибыла в отделение Москва-42.</span>
                    </div>
                    <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                        <span className="text-gray-600 text-sm">Посылка <span className="font-mono font-bold">#TRK123</span> отправлена в сортировочный центр.</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;