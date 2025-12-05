import api from './axios';

/**
 * Получить список всех пользователей
 * @param {Object} params - Параметры запроса
 * @param {number} params.skip - Количество пропускаемых записей (пагинация)
 * @param {number} params.limit - Максимальное количество записей
 * @returns {Promise<Array>} - Массив пользователей
 */
export const getUsers = async (params = {}) => {
  try {
    const response = await api.get('/users/', { params });
    return response.data;
  } catch (error) {
    console.error('Get users error:', error);
    throw error;
  }
};

/**
 * Получить пользователя по ID
 * @param {number} userId - ID пользователя
 * @returns {Promise<Object>} - Данные пользователя
 */
export const getUserById = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Get user by id error:', error);
    throw error;
  }
};

/**
 * Получить текущего пользователя
 * @returns {Promise<Object>} - Данные текущего пользователя
 */
export const getCurrentUser = async () => {
  try {
    const response = await api.get('/users/me');
    return response.data;
  } catch (error) {
    console.error('Get current user error:', error);
    throw error;
  }
};

/**
 * Обновить профиль текущего пользователя
 * @param {Object} userData - Обновляемые данные
 * @param {string} userData.email - Новый email (опционально)
 * @param {string} userData.password - Новый пароль (опционально)
 * @param {string} userData.full_name - Новое полное имя (опционально)
 * @returns {Promise<Object>} - Обновленные данные пользователя
 */
export const updateCurrentUser = async (userData) => {
  try {
    const response = await api.put('/users/me', userData);
    return response.data;
  } catch (error) {
    console.error('Update current user error:', error);
    throw error;
  }
};