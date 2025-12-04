import api from './axios';

/**
 * Получить список всех посылок
 * @param {Object} params - Параметры запроса
 * @param {number} params.skip - Количество пропускаемых записей (пагинация)
 * @param {number} params.limit - Максимальное количество записей
 * @returns {Promise<Array>} - Массив посылок
 */
export const getShipments = async (params = {}) => {
  try {
    const response = await api.get('/shipments/', { params });
    return response.data;
  } catch (error) {
    console.error('Get shipments error:', error);
    throw error;
  }
};

/**
 * Получить посылку по ID
 * @param {number} shipmentId - ID посылки
 * @returns {Promise<Object>} - Данные посылки
 */
export const getShipmentById = async (shipmentId) => {
  try {
    const response = await api.get(`/shipments/${shipmentId}`);
    return response.data;
  } catch (error) {
    console.error('Get shipment by id error:', error);
    throw error;
  }
};

/**
 * Получить посылку, готовые к выдаче в отделении назначения
 * @param {number} officeId - ID отделения назначения
 * @param {Object} params - Параметры запроса
 * @param {number} params.skip - Количество пропускаемых записей (пагинация)
 * @param {number} params.limit - Максимальное количество записей
 * @returns {Promise<Array>} - Массив посылок в отделении
 */
export const getShipmentsAtOffice = async (officeId, params = {}) => {
  try {
    const response = await api.get(`/shipments/at-office/${officeId}`, { params });
    return response.data;
  } catch (error) {
    console.error('Get shipments at office error:', error);
    throw error;
  }
};

/**
 * Создать новое посылки (требуются права администратора)
 * @param {Object} shipmentData - Данные посылки
 * @param {number} shipmentData.sender_id - ID отправителя
 * @param {number} shipmentData.recipient_id - ID получателя
 * @param {number} shipmentData.origin_office_id - ID отделения посылки
 * @param {number} shipmentData.destination_office_id - ID отделения назначения
 * @param {number} shipmentData.weight_kg - Вес в кг
 * @param {string} shipmentData.description - Описание (опционально)
 * @returns {Promise<Object>} - Созданная посылка
 */
export const createShipment = async (shipmentData) => {
  try {
    const response = await api.post('/shipments/', shipmentData);
    return response.data;
  } catch (error) {
    console.error('Create shipment error:', error);
    throw error;
  }
};

/**
 * Обновить посылку (требуются права администратора)
 * @param {number} shipmentId - ID посылки
 * @param {Object} shipmentData - Обновляемые данные
 * @param {number} shipmentData.status - Новый статус (опционально)
 * @param {number} shipmentData.weight_kg - Новый вес (опционально)
 * @param {string} shipmentData.description - Новое описание (опционально)
 * @returns {Promise<Object>} - Обновленная посылка
 */
export const updateShipment = async (shipmentId, shipmentData) => {
  try {
    const response = await api.put(`/shipments/${shipmentId}`, shipmentData);
    return response.data;
  } catch (error) {
    console.error('Update shipment error:', error);
    throw error;
  }
};

/**
 * Получить посылку текущего пользователя
 * @param {Object} params - Параметры запроса
 * @param {number} params.skip - Количество пропускаемых записей (пагинация)
 * @param {number} params.limit - Максимальное количество записей
 * @returns {Promise<Array>} - Массив посылок пользователя
 */
export const getMyShipments = async (params = {}) => {
  try {
    const response = await api.get('/shipments/my-shipments', { params });
    return response.data;
  } catch (error) {
    console.error('Get my shipments error:', error);
    throw error;
  }
};

/**
 * Удалить посылку (требуются права администратора)
 * @param {number} shipmentId - ID посылки
 * @returns {Promise<Object>} - Результат удаления
 */
export const deleteShipment = async (shipmentId) => {
  try {
    const response = await api.delete(`/shipments/${shipmentId}`);
    return response.data;
  } catch (error) {
    console.error('Delete shipment error:', error);
    throw error;
  }
};
