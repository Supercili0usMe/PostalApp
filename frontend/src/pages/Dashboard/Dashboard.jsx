import React, { useState, useEffect } from 'react';
import { Package, MapPin, ChevronRight, Users, Building, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../utils/constants';
import { getSystemStats, getRecentEvents } from '../../api/admin';
import { getUserStats, getUserRecentEvents } from '../../api/dashboard';

const Card = ({ title, value, icon: Icon, colorClass }) => (
    <div className={`bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border-l-4 ${colorClass}`}>
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
                <p className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">{value}</p>
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-full">
                <Icon className="w-6 h-6 text-gray-400 dark:text-gray-500" />
            </div>
        </div>
    </div>
);

const EventItem = ({ event }) => {
    const getColorClass = (color) => {
        const colorMap = {
            green: 'bg-green-500',
            blue: 'bg-blue-500',
            yellow: 'bg-yellow-500',
            purple: 'bg-purple-500',
            red: 'bg-red-500'
        };
        return colorMap[color] || 'bg-gray-500';
    };

    const formatTimestamp = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffHours / 24);

        if (diffHours < 1) {
            return 'только что';
        } else if (diffHours < 24) {
            return `${diffHours} ч назад`;
        } else if (diffDays < 7) {
            return `${diffDays} д назад`;
        } else {
            return date.toLocaleDateString('ru-RU');
        }
    };

    return (
        <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className={`w-2 h-2 ${getColorClass(event.color)} rounded-full mr-3`}></div>
            <div className="flex-1">
                <span className="text-gray-600 dark:text-gray-300 text-sm">
                    {event.description}
                    {event.tracking_number && (
                        <span className="font-mono font-bold ml-1">#{event.tracking_number}</span>
                    )}
                </span>
                <div className="text-xs text-gray-400 mt-1">
                    {formatTimestamp(event.timestamp)}
                </div>
            </div>
        </div>
    );
};

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);

                // Выбираем какие данные загружать в зависимости от роли пользователя
                let statsData, eventsData;

                if (user.role === USER_ROLES.ADMIN || user.role === USER_ROLES.EMPLOYEE) {
                    // Для администраторов и сотрудников - системная статистика
                    [statsData, eventsData] = await Promise.all([
                        getSystemStats(),
                        getRecentEvents(10)
                    ]);
                } else {
                    // Для обычных пользователей - их личная статистика
                    [statsData, eventsData] = await Promise.all([
                        getUserStats(),
                        getUserRecentEvents(10)
                    ]);
                }

                setStats(statsData);
                setEvents(eventsData);
                setError(null);
            } catch (err) {
                console.error('Failed to load data:', err);
                setError('Не удалось загрузить данные');

                // Устанавливаем значения по умолчанию в случае ошибки
                if (user.role === USER_ROLES.ADMIN || user.role === USER_ROLES.EMPLOYEE) {
                    setStats({
                        total_shipments: 0,
                        active_shipments: 0,
                        in_transit_shipments: 0,
                        ready_for_pickup_shipments: 0,
                        canceled_shipments: 0,
                        total_users: 0,
                        total_offices: 0,
                        delivered: 0
                    });
                } else {
                    setStats({
                        active_shipments: 0,
                        in_transit_shipments: 0,
                        ready_for_pickup_shipments: 0,
                        canceled_shipments: 0
                    });
                }
                setEvents([]);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [user.role]);

    const getCardData = () => {
        if (!stats) return [];

        let cardData = [];

        if (user.role === USER_ROLES.CLIENT) {
            // Для обычных пользователей показываем их личную статистику
            cardData = [
                { title: 'Активные посылки', value: stats.active_shipments, icon: Package, colorClass: 'border-indigo-500' },
                { title: 'В пути', value: stats.in_transit_shipments, icon: ChevronRight, colorClass: 'border-yellow-500' },
                { title: 'Ожидают выдачи', value: stats.ready_for_pickup_shipments, icon: MapPin, colorClass: 'border-green-500' },
                { title: 'Отменённые', value: stats.canceled_shipments, icon: Package, colorClass: 'border-red-500' },
            ];
        } else {
            // Для администраторов и сотрудников показываем системную статистику
            cardData = [
                { title: 'Активные посылки', value: stats.active_shipments, icon: Package, colorClass: 'border-indigo-500' },
                { title: 'В пути', value: stats.in_transit_shipments, icon: ChevronRight, colorClass: 'border-yellow-500' },
                { title: 'Ожидают выдачи', value: stats.ready_for_pickup_shipments, icon: MapPin, colorClass: 'border-green-500' },
                { title: 'Отменённые', value: stats.canceled_shipments, icon: Package, colorClass: 'border-red-500' },
                { title: 'Пользователи', value: stats.total_users, icon: Users, colorClass: 'border-purple-500' },
                { title: 'Отделения', value: stats.total_offices, icon: Building, colorClass: 'border-teal-500' },
            ];

            // Добавляем дополнительные карточки для админов
            cardData.unshift(
                { title: 'Все посылки', value: stats.total_shipments, icon: TrendingUp, colorClass: 'border-blue-500' },
                { title: 'Доставлено', value: stats.delivered, icon: Package, colorClass: 'border-green-600' }
            );
        }

        return cardData;
    };

    const cardData = getCardData();

    if (loading) {
        return (
            <div className="space-y-8">
                {/* Загрузка */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[...Array(6)].map((_, index) => (
                        <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-gray-300 animate-pulse">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                                </div>
                                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Приветствие */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                    Добро пожаловать, {user?.fullName || user?.email}!
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    {user?.role === USER_ROLES.CLIENT
                        ? 'Здесь вы можете отслеживать статус ваших посылок и управлять вашими отправлениями.'
                        : 'Здесь вы можете отслеживать общую статистику системы и управлять отправлениями.'
                    }
                </p>
            </div>

            {/* Ошибка */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Статистика */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {cardData.map((data, index) => (
                    <Card key={index} {...data} />
                ))}
            </div>

            {/* Дополнительная информация для разных ролей */}
            {user?.role === USER_ROLES.CLIENT && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-6 rounded-2xl">
                    <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">Для клиентов</h2>
                    <p className="text-blue-700 dark:text-blue-300">
                        В разделе "Мои посылки" вы можете отслеживать статус ваших отправлений
                        просматривать историю доставок и управлять вашими посылками.
                    </p>
                </div>
            )}

            {user?.role === USER_ROLES.EMPLOYEE && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-6 rounded-2xl">
                    <h2 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-2">Для сотрудников</h2>
                    <p className="text-green-700 dark:text-green-300">
                        В разделе "Управление посылками" вы можете просматривать все посылки,
                        изменять их статус и управлять процессом доставки.
                    </p>
                </div>
            )}

            {user?.role === USER_ROLES.ADMIN && (
                <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-6 rounded-2xl">
                    <h2 className="text-lg font-semibold text-purple-900 dark:text-purple-100 mb-2">Для администраторов</h2>
                    <p className="text-purple-700 dark:text-purple-300">
                        В разделе "Панель админа" вы можете управлять пользователями,
                        просматривать детальную статистику и контролировать систему.
                    </p>
                </div>
            )}

            {/* Недавние действия */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
                    {user?.role === USER_ROLES.CLIENT ? 'Недавние действия' : 'Последние события системы'}
                </h2>
                <div className="space-y-4">
                    {events.length > 0 ? (
                        events.map((event) => (
                            <EventItem key={event.id} event={event} />
                        ))
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <p>Нет недавних действий</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
