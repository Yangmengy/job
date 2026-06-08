// services/settingsService.js - 设置管理服务

const storageService = require('./storageService')

const app = getApp()

/**
 * 设置管理服务
 */
class SettingsService {
  /**
   * 获取 storage key
   */
  getStorageKey() {
    return app.globalData.STORAGE_KEYS.SETTINGS
  }

  /**
   * 获取用户设置
   * @returns {Object} 设置对象
   */
  getSettings() {
    const defaultSettings = app.globalData.DEFAULT_SETTINGS
    const settings = storageService.get(this.getStorageKey(), defaultSettings)
    
    // 合并默认设置，确保新增的设置项有默认值
    return {
      ...defaultSettings,
      ...settings
    }
  }

  /**
   * 更新设置
   * @param {Object} updates - 要更新的设置项
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  updateSettings(updates) {
    const currentSettings = this.getSettings()
    const newSettings = {
      ...currentSettings,
      ...updates
    }

    const saveResult = storageService.save(this.getStorageKey(), newSettings)
    if (!saveResult.success) {
      return {
        success: false,
        error: '保存设置失败'
      }
    }

    return {
      success: true,
      data: newSettings
    }
  }

  /**
   * 恢复默认设置
   * @returns {Object} {success: boolean, data?: Object}
   */
  restoreDefaults() {
    const defaultSettings = app.globalData.DEFAULT_SETTINGS
    
    const saveResult = storageService.save(this.getStorageKey(), defaultSettings)
    if (!saveResult.success) {
      return {
        success: false,
        error: '恢复默认设置失败'
      }
    }

    return {
      success: true,
      data: defaultSettings
    }
  }

  /**
   * 获取打卡提醒设置
   * @returns {Object} {enabled, time}
   */
  getCheckInReminder() {
    const settings = this.getSettings()
    return settings.checkInReminder || {
      enabled: false,
      time: '09:00'
    }
  }

  /**
   * 设置打卡提醒
   * @param {boolean} enabled - 是否启用
   * @param {string} time - 提醒时间 HH:mm
   * @returns {Object} {success: boolean}
   */
  setCheckInReminder(enabled, time) {
    return this.updateSettings({
      checkInReminder: {
        enabled,
        time: time || '09:00'
      }
    })
  }

  /**
   * 获取面试提醒设置
   * @returns {Object} {enabled}
   */
  getInterviewReminder() {
    const settings = this.getSettings()
    return settings.interviewReminder || {
      enabled: true
    }
  }

  /**
   * 设置面试提醒
   * @param {boolean} enabled - 是否启用
   * @returns {Object} {success: boolean}
   */
  setInterviewReminder(enabled) {
    return this.updateSettings({
      interviewReminder: {
        enabled
      }
    })
  }

  /**
   * 获取当前主题
   * @returns {string} 主题名称
   */
  getTheme() {
    const settings = this.getSettings()
    return settings.theme || '简洁'
  }

  /**
   * 设置主题
   * @param {string} theme - 主题名称（简洁/商务）
   * @returns {Object} {success: boolean}
   */
  setTheme(theme) {
    if (!app.globalData.THEMES.includes(theme)) {
      return {
        success: false,
        error: '无效的主题'
      }
    }

    return this.updateSettings({ theme })
  }

  /**
   * 应用主题到页面
   * @param {string} theme - 主题名称
   */
  applyTheme(theme) {
    // 获取页面实例
    const pages = getCurrentPages()
    if (pages.length === 0) return

    const currentPage = pages[pages.length - 1]
    
    // 根据主题设置页面的 class
    if (theme === '商务') {
      // 添加商务主题 class
      if (currentPage.setData) {
        currentPage.setData({
          themeClass: 'theme-business'
        })
      }
    } else {
      // 默认简洁主题
      if (currentPage.setData) {
        currentPage.setData({
          themeClass: ''
        })
      }
    }
  }

  /**
   * 获取数据版本
   * @returns {string}
   */
  getDataVersion() {
    const settings = this.getSettings()
    return settings.version || '1.0.0'
  }

  /**
   * 更新数据版本
   * @param {string} version - 版本号
   * @returns {Object} {success: boolean}
   */
  updateDataVersion(version) {
    return this.updateSettings({ version })
  }

  /**
   * 获取用户信息
   * @returns {Object|null}
   */
  getUserInfo() {
    return storageService.get(app.globalData.STORAGE_KEYS.USER_INFO, null)
  }

  /**
   * 更新用户信息
   * @param {Object} userInfo - 用户信息 {name, school, major, skills, etc.}
   * @returns {Object} {success: boolean}
   */
  updateUserInfo(userInfo) {
    const saveResult = storageService.save(
      app.globalData.STORAGE_KEYS.USER_INFO, 
      userInfo
    )
    
    if (!saveResult.success) {
      return {
        success: false,
        error: '保存用户信息失败'
      }
    }

    return {
      success: true,
      data: userInfo
    }
  }
}

// 创建单例实例
const settingsService = new SettingsService()

module.exports = settingsService
