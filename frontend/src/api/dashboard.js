import api from './axios';

/**
 * Получить статистику пользователя для дашборда
 * @returns {Promise<Object>} - Статистика пользователя
 */
export const getUserStats = async () => {
  try {
    const response = await api.get('/dashboard/stats');
    return response.data;
  } catch (error) {
    console.error('Get user stats error:', error);
    throw error;
  }
};

/**
 * Получить последние события пользователя
 * @param {number} limit - Максимальное количество событий (по умолчанию 10)
 * @returns {Promise<Array>} - Массив последних событий пользователя
 */
export const getUserRecentEvents = async (limit = 10) => {
  try {
    const response = await api.get('/dashboard/events', { params: { limit } });
    return response.data;
  } catch (error) {
    console.error('Get user recent events error:', error);
    throw error;
  }
};
