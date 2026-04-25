export class UIUpdater {
  constructor(dataManager, industrialScene) {
    this.dataManager = dataManager
    this.industrialScene = industrialScene
    this.devicesList = document.getElementById('devices-list')
    this.alarmsList = document.getElementById('alarms-list')
    
    this.dataManager.onDataUpdate = (devices) => {
      this.updateDevicesUI(devices)
    }
    
    this.dataManager.onAlarmUpdate = (alarms) => {
      this.updateAlarmsUI(alarms)
    }
    
    this.updateDevicesUI(dataManager.getAllDevices())
    this.updateAlarmsUI(dataManager.getAlarms())
  }
  
  updateDevicesUI(devices) {
    this.devicesList.innerHTML = ''
    
    devices.forEach(device => {
      const card = document.createElement('div')
      card.className = 'device-card'
      
      let statusClass = 'normal'
      let statusText = '正常'
      
      switch (device.status) {
        case 'warning':
          statusClass = 'warning'
          statusText = '预警'
          break
        case 'error':
          statusClass = 'error'
          statusText = '故障'
          break
      }
      
      let dataHtml = ''
      if (device.type === 'transformer') {
        dataHtml = `
          <div class="data-item"><span>温度</span><span>${device.temperature.toFixed(1)}°C</span></div>
          <div class="data-item"><span>压力</span><span>${device.pressure.toFixed(2)} MPa</span></div>
          <div class="data-item"><span>功率</span><span>${device.power.toFixed(0)} kW</span></div>
        `
      } else if (device.type === 'sensor') {
        const unit = this.getSensorUnit(device.sensorType)
        dataHtml = `
          <div class="data-item"><span>数值</span><span>${device.value.toFixed(1)} ${unit}</span></div>
        `
      }
      
      card.innerHTML = `
        <h3><span class="status ${statusClass}"></span>${device.name}</h3>
        <div class="data-item"><span>状态</span><span>${statusText}</span></div>
        ${dataHtml}
      `
      
      this.devicesList.appendChild(card)
      
      if (this.industrialScene) {
        this.industrialScene.setDeviceStatus(device.id, device.status)
      }
    })
  }
  
  updateAlarmsUI(alarms) {
    this.alarmsList.innerHTML = ''
    
    if (alarms.length === 0) {
      this.alarmsList.innerHTML = '<p style="color: #22c55e; text-align: center;">暂无报警信息</p>'
      return
    }
    
    alarms.forEach(alarm => {
      const alarmItem = document.createElement('div')
      alarmItem.className = 'alarm-item'
      alarmItem.innerHTML = `
        <div style="font-weight: bold; color: #ef4444;">${alarm.title}</div>
        <div style="font-size: 12px; color: #94a3b8;">${alarm.message}</div>
        <div class="time">${alarm.time}</div>
      `
      
      alarmItem.addEventListener('click', () => {
        this.dataManager.acknowledgeAlarm(alarm.id)
        alarmItem.style.opacity = '0.5'
      })
      
      this.alarmsList.appendChild(alarmItem)
    })
  }
  
  getSensorUnit(type) {
    switch (type) {
      case 'temperature': return '°C'
      case 'pressure': return 'MPa'
      case 'power': return 'kW'
      case 'flow': return 'm³/h'
      case 'level': return '%'
      default: return ''
    }
  }
  
  update() {
    const devices = this.dataManager.getAllDevices()
    const alarms = this.dataManager.getAlarms()
    
    this.updateDevicesUI(devices)
    this.updateAlarmsUI(alarms)
  }
}