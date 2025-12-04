import api from './axios';

/**
 * Получить список всех отправлений
 * @param {Object} params - Параметры запроса
 * @param {number} params.skip - Количество пропускаемых записей (пагинация)
 * @param {number} params.limit - Максимальное количество записей
 * @returns {Promise<Array>} - Массив отправлений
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
 * Получить отправление по ID
 * @param {number} shipmentId - ID отправления
 * @returns {Promise<Object>} - Данные отправления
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
 * Получить отправления, готовые к выдаче в отделении назначения
 * @param {number} officeId - ID отделения назначения
 * @param {Object} params - Параметры запроса
 * @param {number} params.skip - Количество пропускаемых записей (пагинация)
 * @param {number} params.limit - Максимальное количество записей
 * @returns {Promise<Array>} - Массив отправлений в отделении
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
 * Создать новое отправление (требуются права администратора)
 * @param {Object} shipmentData - Данные отправления
 * @param {number} shipmentData.sender_id - ID отправителя
 * @param {number} shipmentData.recipient_id - ID получателя
 * @param {number} shipmentData.origin_office_id - ID отделения отправления
 * @param {number} shipmentData.destination_office_id - ID отделения назначения
 * @param {number} shipmentData.weight_kg - Вес в кг
 * @param {string} shipmentData.description - Описание (опционально)
 * @returns {Promise<Object>} - Созданное отправление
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
 * Обновить отправление (требуются права администратора)
 * @param {number} shipmentId - ID отправления
 * @param {Object} shipmentData - Обновляемые данные
 * @param {number} shipmentData.status - Новый статус (опционально)
 * @param {number} shipmentData.weight_kg - Новый вес (опционально)
 * @param {string} shipmentData.description - Новое описание (опционально)
 * @returns {Promise<Object>} - Обновленное отправление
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
 * Получить отправления текущего пользователя
 * @param {Object} params - Параметры запроса
 * @param {number} params.skip - Количество пропускаемых записей (пагинация)
 * @param {number} params.limit - Максимальное количество записей
 * @returns {Promise<Array>} - Массив отправлений пользователя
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
 * Удалить отправление (требуются права администратора)
 * @param {number} shipmentId - ID отправления
 * @returns {Promise<Object>} - Удаленное отправление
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
