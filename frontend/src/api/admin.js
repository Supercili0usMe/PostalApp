import api from './axios';

/**
 * Получить статистику системы для дашборда администратора
 * @returns {Promise<Object>} - Статистика системы
 */
export const getSystemStats = async () => {
  try {
    const response = await api.get('/admin/stats');
    return response.data;
  } catch (error) {
    console.error('Get system stats error:', error);
    throw error;
  }
};

/**
 * Получить последние события системы
 * @param {number} limit - Максимальное количество событий (по умолчанию 10)
 * @returns {Promise<Array>} - Массив последних событий
 */
export const getRecentEvents = async (limit = 10) => {
  try {
    const response = await api.get('/admin/events', { params: { limit } });
    return response.data;
  } catch (error) {
    console.error('Get recent events error:', error);
    throw error;
  }
};

/**
 * Получить список всех пользователей (для администратора)
 * @param {Object} params - Параметры запроса
 * @param {number} params.skip - Количество пропускаемых записей (пагинация)
 * @param {number} params.limit - Максимальное количество записей
 * @returns {Promise<Array>} - Массив пользователей
 */
export const getAllUsers = async (params = {}) => {
  try {
    const response = await api.get('/admin/users', { params });
    return response.data;
  } catch (error) {
    console.error('Get all users error:', error);
    throw error;
  }
};

/**
 * Создать нового пользователя (требуются права администратора)
 * @param {Object} userData - Данные пользователя
 * @param {string} userData.email - Email пользователя
 * @param {string} userData.password - Пароль пользователя
 * @param {string} userData.full_name - Полное имя (опционально)
 * @param {boolean} userData.is_active - Статус активности (опционально)
 * @param {boolean} userData.is_superuser - Статус суперюзера (опционально)
 * @param {number} userData.role - Роль пользователя (0: Клиент, 1: Сотрудник, 2: Администратор)
 * @returns {Promise<Object>} - Созданный пользователь
 */
export const createUser = async (userData) => {
  try {
    const response = await api.post('/admin/users', userData);
    return response.data;
  } catch (error) {
    console.error('Create user error:', error);
    throw error;
  }
};

/**
 * Обновить пользователя (требуются права администратора)
 * @param {number} userId - ID пользователя
 * @param {Object} userData - Обновляемые данные
 * @param {string} userData.email - Новый email (опционально)
 * @param {string} userData.password - Новый пароль (опционально)
 * @param {string} userData.full_name - Новое полное имя (опционально)
 * @param {boolean} userData.is_active - Новый статус активности (опционально)
 * @param {boolean} userData.is_superuser - Новый статус суперюзера (опционально)
 * @param {number} userData.role - Новая роль (опционально)
 * @returns {Promise<Object>} - Обновленный пользователь
 */
export const updateUser = async (userId, userData) => {
  try {
    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data;
  } catch (error) {
    console.error('Update user error:', error);
    throw error;
  }
};

/**
 * Удалить пользователя (требуются права администратора)
 * @param {number} userId - ID пользователя
 * @returns {Promise<Object>} - Результат удаления
 */
export const deleteUser = async (userId) => {
  try {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Delete user error:', error);
    throw error;
  }
};
