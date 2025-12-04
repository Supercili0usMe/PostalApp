import api from './axios';

/**
 * Получить список всех почтовых отделений
 * @param {Object} params - Параметры запроса
 * @param {number} params.skip - Количество пропускаемых записей (пагинация)
 * @param {number} params.limit - Максимальное количество записей
 * @returns {Promise<Array>} - Массив отделений
 */
export const getOffices = async (params = {}) => {
  try {
    const response = await api.get('/offices/', { params });
    return response.data;
  } catch (error) {
    console.error('Get offices error:', error);
    throw error;
  }
};

/**
 * Получить отделение по ID
 * @param {number} officeId - ID отделения
 * @returns {Promise<Object>} - Данные отделения
 */
export const getOfficeById = async (officeId) => {
  try {
    const response = await api.get(`/offices/${officeId}`);
    return response.data;
  } catch (error) {
    console.error('Get office by id error:', error);
    throw error;
  }
};

/**
 * Создать новое отделение (требуются права администратора)
 * @param {Object} officeData - Данные отделения
 * @param {string} officeData.name - Название отделения
 * @param {string} officeData.city - Город
 * @param {string} officeData.address - Адрес
 * @param {number} officeData.latitude - Широта (опционально)
 * @param {number} officeData.longitude - Долгота (опционально)
 * @returns {Promise<Object>} - Созданное отделение
 */
export const createOffice = async (officeData) => {
  try {
    const response = await api.post('/offices/', officeData);
    return response.data;
  } catch (error) {
    console.error('Create office error:', error);
    throw error;
  }
};

/**
 * Обновить отделение (требуются права администратора)
 * @param {number} officeId - ID отделения
 * @param {Object} officeData - Обновляемые данные
 * @param {string} officeData.name - Название отделения
 * @param {string} officeData.city - Город
 * @param {string} officeData.address - Адрес
 * @param {number} officeData.latitude - Широта (опционально)
 * @param {number} officeData.longitude - Долгота (опционально)
 * @returns {Promise<Object>} - Обновленное отделение
 */
export const updateOffice = async (officeId, officeData) => {
  try {
    const response = await api.put(`/offices/${officeId}`, officeData);
    return response.data;
  } catch (error) {
    console.error('Update office error:', error);
    throw error;
  }
};

/**
 * Удалить отделение (требуются права администратора)
 * @param {number} officeId - ID отделения
 * @returns {Promise<Object>} - Удаленное отделение
 */
export const deleteOffice = async (officeId) => {
  try {
    const response = await api.delete(`/offices/${officeId}`);
    return response.data;
  } catch (error) {
    console.error('Delete office error:', error);
    throw error;
  }
};
