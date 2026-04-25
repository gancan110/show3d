/**
 * API接口管理模块
 * 集中管理所有API端点，便于维护和调用
 */

import { http } from '../utils/http'

/**
 * 模型相关API
 */
export const modelApi = {
  /**
   * 获取模型列表
   * @returns {Promise<Array>} 模型列表
   */
  getModelList: () => http.get('/models'),

  /**
   * 获取单个模型详情
   * @param {string} modelId - 模型ID
   * @returns {Promise<Object>} 模型详情
   */
  getModel: (modelId) => http.get(`/models/${modelId}`),

  /**
   * 上传模型
   * @param {FormData} formData - 表单数据
   * @returns {Promise<Object>} 上传结果
   */
  uploadModel: (formData) => http.post('/models/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  /**
   * 更新模型信息
   * @param {string} modelId - 模型ID
   * @param {Object} data - 更新数据
   * @returns {Promise<Object>} 更新结果
   */
  updateModel: (modelId, data) => http.put(`/models/${modelId}`, data),

  /**
   * 删除模型
   * @param {string} modelId - 模型ID
   * @returns {Promise<Object>} 删除结果
   */
  deleteModel: (modelId) => http.delete(`/models/${modelId}`)
}

/**
 * 设备相关API
 */
export const deviceApi = {
  /**
   * 获取设备列表
   * @param {Object} params - 查询参数
   * @returns {Promise<Array>} 设备列表
   */
  getDeviceList: (params = {}) => http.get('/devices', params),

  /**
   * 获取单个设备详情
   * @param {string} deviceId - 设备ID
   * @returns {Promise<Object>} 设备详情
   */
  getDevice: (deviceId) => http.get(`/devices/${deviceId}`),

  /**
   * 创建设备
   * @param {Object} data - 设备数据
   * @returns {Promise<Object>} 创建结果
   */
  createDevice: (data) => http.post('/devices', data),

  /**
   * 更新设备信息
   * @param {string} deviceId - 设备ID
   * @param {Object} data - 更新数据
   * @returns {Promise<Object>} 更新结果
   */
  updateDevice: (deviceId, data) => http.put(`/devices/${deviceId}`, data),

  /**
   * 删除设备
   * @param {string} deviceId - 设备ID
   * @returns {Promise<Object>} 删除结果
   */
  deleteDevice: (deviceId) => http.delete(`/devices/${deviceId}`),

  /**
   * 获取设备实时数据
   * @param {string} deviceId - 设备ID
   * @returns {Promise<Object>} 实时数据
   */
  getDeviceRealtimeData: (deviceId) => http.get(`/devices/${deviceId}/realtime`),

  /**
   * 获取设备历史数据
   * @param {string} deviceId - 设备ID
   * @param {Object} params - 查询参数（startTime, endTime）
   * @returns {Promise<Array>} 历史数据
   */
  getDeviceHistory: (deviceId, params = {}) => http.get(`/devices/${deviceId}/history`, params)
}

/**
 * 报警相关API
 */
export const alarmApi = {
  /**
   * 获取报警列表
   * @param {Object} params - 查询参数
   * @returns {Promise<Array>} 报警列表
   */
  getAlarmList: (params = {}) => http.get('/alarms', params),

  /**
   * 获取单个报警详情
   * @param {string} alarmId - 报警ID
   * @returns {Promise<Object>} 报警详情
   */
  getAlarm: (alarmId) => http.get(`/alarms/${alarmId}`),

  /**
   * 确认报警
   * @param {string} alarmId - 报警ID
   * @returns {Promise<Object>} 确认结果
   */
  acknowledgeAlarm: (alarmId) => http.put(`/alarms/${alarmId}/acknowledge`),

  /**
   * 批量确认报警
   * @param {Array} alarmIds - 报警ID列表
   * @returns {Promise<Object>} 确认结果
   */
  acknowledgeAlarms: (alarmIds) => http.put('/alarms/acknowledge', { alarmIds }),

  /**
   * 关闭报警
   * @param {string} alarmId - 报警ID
   * @returns {Promise<Object>} 关闭结果
   */
  closeAlarm: (alarmId) => http.put(`/alarms/${alarmId}/close`)
}

/**
 * 数据统计API
 */
export const statisticsApi = {
  /**
   * 获取设备统计概览
   * @returns {Promise<Object>} 统计数据
   */
  getOverview: () => http.get('/statistics/overview'),

  /**
   * 获取设备状态统计
   * @returns {Promise<Object>} 状态统计
   */
  getDeviceStatusStats: () => http.get('/statistics/device-status'),

  /**
   * 获取报警统计
   * @param {Object} params - 查询参数
   * @returns {Promise<Object>} 报警统计
   */
  getAlarmStats: (params = {}) => http.get('/statistics/alarms', params),

  /**
   * 获取趋势数据
   * @param {string} deviceId - 设备ID
   * @param {string} metric - 指标名称
   * @param {Object} params - 查询参数
   * @returns {Promise<Array>} 趋势数据
   */
  getTrend: (deviceId, metric, params = {}) => 
    http.get(`/statistics/trend/${deviceId}/${metric}`, params)
}

/**
 * 用户相关API
 */
export const userApi = {
  /**
   * 用户登录
   * @param {Object} credentials - 登录凭证
   * @returns {Promise<Object>} 登录结果
   */
  login: (credentials) => http.post('/auth/login', credentials),

  /**
   * 用户登出
   * @returns {Promise<Object>} 登出结果
   */
  logout: () => http.post('/auth/logout'),

  /**
   * 获取当前用户信息
   * @returns {Promise<Object>} 用户信息
   */
  getCurrentUser: () => http.get('/users/me'),

  /**
   * 更新用户信息
   * @param {Object} data - 用户数据
   * @returns {Promise<Object>} 更新结果
   */
  updateUser: (data) => http.put('/users/me', data),

  /**
   * 修改密码
   * @param {Object} data - 密码数据
   * @returns {Promise<Object>} 修改结果
   */
  changePassword: (data) => http.post('/users/me/change-password', data)
}

/**
 * 配置相关API
 */
export const configApi = {
  /**
   * 获取系统配置
   * @returns {Promise<Object>} 系统配置
   */
  getSystemConfig: () => http.get('/config/system'),

  /**
   * 更新系统配置
   * @param {Object} data - 配置数据
   * @returns {Promise<Object>} 更新结果
   */
  updateSystemConfig: (data) => http.put('/config/system', data),

  /**
   * 获取场景配置
   * @param {string} sceneId - 场景ID
   * @returns {Promise<Object>} 场景配置
   */
  getSceneConfig: (sceneId) => http.get(`/config/scenes/${sceneId}`),

  /**
   * 更新场景配置
   * @param {string} sceneId - 场景ID
   * @param {Object} data - 配置数据
   * @returns {Promise<Object>} 更新结果
   */
  updateSceneConfig: (sceneId, data) => http.put(`/config/scenes/${sceneId}`, data)
}

/**
 * 导出所有API
 */
export const api = {
  model: modelApi,
  device: deviceApi,
  alarm: alarmApi,
  statistics: statisticsApi,
  user: userApi,
  config: configApi
}

export default api