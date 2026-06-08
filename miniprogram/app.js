// app.js
const { STORAGE_KEYS } = require('./config/constants')
const { JOB_STATUS, JOB_TYPES, APPLY_CHANNELS, PRIORITIES, INTERVIEW_ROUNDS, INTERVIEW_FORMATS, INTERVIEW_RESULTS, NOTE_CATEGORIES, THEMES } = require('./config/enums')
const dataIntegrityService = require('./services/dataIntegrityService')
const backupService = require('./services/backupService')

App({
  onLaunch() {
    console.log('求职打卡小程序启动')
    
    // 初始化数据
    this.initializeData()
    
    // 检查数据版本，执行迁移（如果需要）
    this.checkDataVersion()
    
    // 延迟执行数据完整性检查（避免阻塞启动）
    setTimeout(() => {
      dataIntegrityService.autoCheckAndRepair()
    }, 1000)

    // 延迟执行自动备份（避免阻塞启动）
    setTimeout(() => {
      backupService.autoBackup()
    }, 2000)
  },

  onShow() {
    // 应用显示时检查即将到来的面试提醒
    this.checkUpcomingInterviews()
  },

  initializeData() {
    // 确保所有必要的storage key都已初始化
    if (!wx.getStorageSync(STORAGE_KEYS.CHECK_INS)) {
      wx.setStorageSync(STORAGE_KEYS.CHECK_INS, [])
    }
    if (!wx.getStorageSync(STORAGE_KEYS.JOBS)) {
      wx.setStorageSync(STORAGE_KEYS.JOBS, [])
    }
    if (!wx.getStorageSync(STORAGE_KEYS.INTERVIEWS)) {
      wx.setStorageSync(STORAGE_KEYS.INTERVIEWS, [])
    }
    if (!wx.getStorageSync(STORAGE_KEYS.NOTES)) {
      wx.setStorageSync(STORAGE_KEYS.NOTES, [])
    }
    if (!wx.getStorageSync(STORAGE_KEYS.SETTINGS)) {
      wx.setStorageSync(STORAGE_KEYS.SETTINGS, this.globalData.DEFAULT_SETTINGS)
    }
  },

  checkDataVersion() {
    const settings = wx.getStorageSync(STORAGE_KEYS.SETTINGS)
    const currentVersion = '1.0.0'
    
    if (!settings.version || settings.version !== currentVersion) {
      console.log('数据版本不匹配，可能需要迁移')
      // TODO: 实现数据迁移逻辑
      settings.version = currentVersion
      wx.setStorageSync(STORAGE_KEYS.SETTINGS, settings)
    }
  },

  checkUpcomingInterviews() {
    // TODO: 检查即将到来的面试并发送提醒
  },

  globalData: {
    // 兼容性保留：继续暴露枚举（建议直接使用config导入）
    STORAGE_KEYS,
    JOB_STATUS,
    JOB_TYPES,
    APPLY_CHANNELS,
    PRIORITIES,
    INTERVIEW_ROUNDS,
    INTERVIEW_FORMATS,
    INTERVIEW_RESULTS,
    NOTE_CATEGORIES,
    THEMES,

    // 默认设置
    DEFAULT_SETTINGS: {
      checkInReminder: {
        enabled: false,
        time: '09:00'
      },
      interviewReminder: {
        enabled: true
      },
      theme: '简洁',
      version: '1.0.0'
    }
  }
})
