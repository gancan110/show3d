/**
 * 数据管理器类
 * 负责管理设备数据、模拟实时数据更新和报警系统
 */

import { api } from '../api'

export class DataManager {
  /**
   * 构造函数
   * 初始化设备列表和报警数组
   */
  constructor() {
    this.devices = []                   // 设备列表
    this.alarms = []                    // 报警列表
    this.updateInterval = 0             // 更新间隔计数器
    this.onDataUpdate = null            // 数据更新回调函数
    this.onAlarmUpdate = null           // 报警更新回调函数
    this.isConnected = false            // 是否连接到后端
    this.autoUpdateEnabled = true       // 是否启用自动更新
  }
  
  /**
   * 初始化数据
   * 尝试从后端获取数据，如果失败则使用模拟数据
   */
  async initialize() {
    try {
      // 尝试从后端获取设备列表
      const devices = await api.device.getDeviceList()
      this.devices = devices
      this.isConnected = true
      console.log('成功从后端获取设备数据')
    } catch (error) {
      // 如果后端不可用，使用模拟数据
      console.warn('后端服务不可用，使用模拟数据')
      this.devices = this.createMockDevices()
      this.isConnected = false
    }
    
    // 触发初始数据回调
    if (this.onDataUpdate) {
      this.onDataUpdate([...this.devices])
    }
  }
  
  /**
   * 创建模拟设备数据
   * @returns {Array} 模拟设备数组
   */
  createMockDevices() {
    return [
      { id: 'T1', name: '1号变压器', type: 'transformer', status: 'normal', temperature: 45.2, pressure: 0.8, power: 250, lastUpdate: Date.now() },
      { id: 'T2', name: '2号变压器', type: 'transformer', status: 'normal', temperature: 42.8, pressure: 0.78, power: 230, lastUpdate: Date.now() },
      { id: 'T3', name: '3号变压器', type: 'transformer', status: 'normal', temperature: 48.5, pressure: 0.82, power: 265, lastUpdate: Date.now() },
      { id: 'S1', name: '温度传感器A', type: 'sensor', sensorType: 'temperature', status: 'normal', value: 28.5, lastUpdate: Date.now() },
      { id: 'S2', name: '压力传感器B', type: 'sensor', sensorType: 'pressure', status: 'normal', value: 1.2, lastUpdate: Date.now() },
      { id: 'S3', name: '功率传感器C', type: 'sensor', sensorType: 'power', status: 'normal', value: 450, lastUpdate: Date.now() },
      { id: 'S4', name: '流量传感器D', type: 'sensor', sensorType: 'flow', status: 'normal', value: 120, lastUpdate: Date.now() },
      { id: 'S5', name: '液位传感器E', type: 'sensor', sensorType: 'level', status: 'normal', value: 75, lastUpdate: Date.now() }
    ]
  }
  
  /**
   * 更新数据（每帧调用）
   * @param {number} delta - 时间增量（秒）
   */
  update(delta) {
    // 如果禁用自动更新，直接返回
    if (!this.autoUpdateEnabled) return
    
    this.updateInterval += delta
    
    // 每2秒更新一次设备数据
    if (this.updateInterval >= 2) {
      this.updateInterval = 0
      
      if (this.isConnected) {
        this.fetchRealData()
      } else {
        this.updateDeviceData()
      }
    }
  }
  
  /**
   * 从后端获取实时数据
   */
  async fetchRealData() {
    try {
      // 获取所有设备的实时数据
      const devices = await api.device.getDeviceList()
      
      // 更新本地设备数据
      devices.forEach(device => {
        const localDevice = this.devices.find(d => d.id === device.id)
        if (localDevice) {
          Object.assign(localDevice, device)
        }
      })
      
      // 更新报警列表
      const alarms = await api.alarm.getAlarmList({ status: 'active' })
      this.alarms = alarms
      
      // 触发回调
      if (this.onDataUpdate) {
        this.onDataUpdate([...this.devices])
      }
      if (this.onAlarmUpdate) {
        this.onAlarmUpdate([...this.alarms])
      }
    } catch (error) {
      console.error('获取实时数据失败:', error)
      // 如果后端不可用，切换到模拟模式
      this.isConnected = false
    }
  }
  
  /**
   * 更新设备数据（模拟模式）
   * 模拟设备参数的实时变化，并检测报警条件
   */
  updateDeviceData() {
    this.devices.forEach(device => {
      // 处理变压器类型设备
      if (device.type === 'transformer') {
        // 添加随机波动
        device.temperature += (Math.random() - 0.5) * 2  // 温度波动 ±1°C
        device.pressure += (Math.random() - 0.5) * 0.05  // 压力波动 ±0.025 MPa
        device.power += (Math.random() - 0.5) * 10       // 功率波动 ±5 kW
        
        // 限制参数范围
        device.temperature = Math.max(35, Math.min(65, device.temperature))
        device.pressure = Math.max(0.5, Math.min(1.2, device.pressure))
        device.power = Math.max(150, Math.min(350, device.power))
        
        // 检测报警条件
        if (device.temperature > 55) {
          device.status = 'warning'
          if (device.temperature > 60) {
            device.status = 'error'
            // 避免重复报警
            if (!this.alarms.find(a => a.deviceId === device.id)) {
              this.addAlarm(device.id, '温度过高', `当前温度: ${device.temperature.toFixed(1)}°C`)
            }
          }
        } else if (device.pressure > 1.0) {
          device.status = 'warning'
        } else {
          device.status = 'normal'
          this.clearAlarm(device.id)
        }
      } 
      // 处理传感器类型设备
      else if (device.type === 'sensor') {
        // 根据传感器类型设置不同的波动范围
        const range = device.sensorType === 'temperature' ? 3 : device.sensorType === 'pressure' ? 0.1 : 5
        device.value += (Math.random() - 0.5) * range
        
        // 限制参数范围
        if (device.sensorType === 'temperature') {
          device.value = Math.max(20, Math.min(40, device.value))
        } else if (device.sensorType === 'pressure') {
          device.value = Math.max(0.5, Math.min(2.0, device.value))
        } else if (device.sensorType === 'power') {
          device.value = Math.max(300, Math.min(600, device.value))
        } else if (device.sensorType === 'flow') {
          device.value = Math.max(80, Math.min(150, device.value))
        } else if (device.sensorType === 'level') {
          device.value = Math.max(30, Math.min(100, device.value))
        }
        
        // 液位过低报警检测
        if (device.sensorType === 'level' && device.value < 40) {
          device.status = 'warning'
          if (!this.alarms.find(a => a.deviceId === device.id)) {
            this.addAlarm(device.id, '液位过低', `当前液位: ${device.value.toFixed(1)}%`)
          }
        } else {
          device.status = 'normal'
          this.clearAlarm(device.id)
        }
      }
      
      // 更新时间戳
      device.lastUpdate = Date.now()
    })
    
    // 触发数据更新回调
    if (this.onDataUpdate) {
      this.onDataUpdate([...this.devices])
    }
  }
  
  /**
   * 添加报警
   * @param {string} deviceId - 设备ID
   * @param {string} title - 报警标题
   * @param {string} message - 报警详情
   */
  addAlarm(deviceId, title, message) {
    const alarm = {
      id: Date.now(),                          // 报警ID（时间戳）
      deviceId: deviceId,                      // 关联设备ID
      title: title,                            // 报警标题
      message: message,                        // 报警详情
      time: new Date().toLocaleTimeString('zh-CN'), // 报警时间
      acknowledged: false                      // 是否已确认
    }
    // 插入到数组开头（最新的在前面）
    this.alarms.unshift(alarm)
    
    // 最多保留5条报警记录
    if (this.alarms.length > 5) {
      this.alarms.pop()
    }
    
    // 触发报警更新回调
    if (this.onAlarmUpdate) {
      this.onAlarmUpdate([...this.alarms])
    }
  }
  
  /**
   * 清除设备的报警
   * @param {string} deviceId - 设备ID
   */
  clearAlarm(deviceId) {
    const index = this.alarms.findIndex(a => a.deviceId === deviceId)
    if (index !== -1) {
      this.alarms.splice(index, 1)
      if (this.onAlarmUpdate) {
        this.onAlarmUpdate([...this.alarms])
      }
    }
  }
  
  /**
   * 手动触发报警（测试用）
   * @param {string} deviceId - 设备ID
   */
  triggerAlarm(deviceId) {
    const device = this.devices.find(d => d.id === deviceId)
    if (device) {
      device.status = 'error'
      this.addAlarm(deviceId, '测试报警', '手动触发的测试报警')
    }
  }
  
  /**
   * 确认报警
   * @param {number} alarmId - 报警ID
   */
  acknowledgeAlarm(alarmId) {
    const alarm = this.alarms.find(a => a.id === alarmId)
    if (alarm) {
      alarm.acknowledged = true
      
      // 如果连接到后端，同步确认状态
      if (this.isConnected) {
        api.alarm.acknowledgeAlarm(alarmId).catch(console.error)
      }
    }
  }
  
  /**
   * 设置自动更新状态
   * @param {boolean} enabled - 是否启用自动更新
   */
  setAutoUpdate(enabled) {
    this.autoUpdateEnabled = enabled
  }
  
  /**
   * 获取连接状态
   * @returns {boolean} 是否连接到后端
   */
  getConnectionStatus() {
    return this.isConnected
  }
  
  /**
   * 获取所有设备
   * @returns {Array} 设备数组
   */
  getAllDevices() {
    return [...this.devices]
  }
  
  /**
   * 根据ID获取设备
   * @param {string} deviceId - 设备ID
   * @returns {Object|undefined} 设备对象
   */
  getDeviceById(deviceId) {
    return this.devices.find(d => d.id === deviceId)
  }
  
  /**
   * 获取所有报警
   * @returns {Array} 报警数组
   */
  getAlarms() {
    return [...this.alarms]
  }
}

/**
 * 创建数据管理器实例
 * @returns {DataManager} 数据管理器实例
 */
export const createDataManager = () => {
  return new DataManager()
}

/**
 * 默认数据管理器实例
 */
export const dataManager = new DataManager()

export default dataManager