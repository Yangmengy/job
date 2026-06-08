// services/storageService.js - 数据存储服务

const { STORAGE_CONFIG } = require('../config/constants')
const { eventBus, EVENTS } = require('../utils/eventBus')

/**
 * 统一的数据存储服务
 * 封装 wx.storage 操作，提供 CRUD 接口
 */
class StorageService {
  constructor() {
    this.backupEnabled = true
  }

  /**
   * 保存数据到 storage（带空间检查和备份）
   * @param {string} key - 存储键名
   * @param {any} data - 要存储的数据
   * @returns {Object} {success: boolean, error?: string}
   */
  save(key, data) {
    try {
      // 1. 检查存储空间
      const spaceCheck = this.checkStorageSpace()
      if (!spaceCheck.hasSpace) {
        eventBus.emit(EVENTS.STORAGE_CRITICAL, { usage: spaceCheck.usage })
        
        wx.showModal({
          title: '存储空间不足',
          content: `已使用${spaceCheck.usage}%，请清理数据后重试`,
          showCancel: false
        })
        
        return {
          success: false,
          error: 'STORAGE_FULL',
          message: '存储空间不足'
        }
      }

      // 2. 备份旧数据
      let oldData = null
      if (this.backupEnabled) {
        try {
          oldData = wx.getStorageSync(key)
        } catch (e) {
          console.warn('备份旧数据失败', e)
        }
      }

      // 3. 保存新数据
      wx.setStorageSync(key, data)

      // 4. 检查是否需要警告
      if (spaceCheck.shouldWarn) {
        eventBus.emit(EVENTS.STORAGE_WARNING, { usage: spaceCheck.usage })
      }

      return { success: true }

    } catch (error) {
      console.error(`Storage save error for key "${key}":`, error)
      
      // 尝试恢复旧数据
      if (oldData !== null && this.backupEnabled) {
        try {
          wx.setStorageSync(key, oldData)
          console.log('已恢复旧数据')
        } catch (e) {
          console.error('恢复数据失败', e)
        }
      }
      
      // 检查是否是存储空间不足
      if (error.message && error.message.includes('exceed')) {
        wx.showToast({
          title: '存储空间不足，请清理数据',
          icon: 'none',
          duration: 3000
        })
        
        return {
          success: false,
          error: 'STORAGE_FULL',
          message: '存储空间不足'
        }
      } else {
        wx.showToast({
          title: '保存失败，请重试',
          icon: 'none',
          duration: 2000
        })
      }
      
      return { 
        success: false, 
        error: error.message || '保存失败'
      }
    }
  }

  /**
   * 检查存储空间
   * @returns {Object} {hasSpace: boolean, shouldWarn: boolean, usage: number}
   */
  checkStorageSpace() {
    const info = this.getStorageInfo()
    const usage = Math.round((info.used / info.limit) * 100)
    
    return {
      hasSpace: usage < (STORAGE_CONFIG.CRITICAL_THRESHOLD * 100),
      shouldWarn: usage >= (STORAGE_CONFIG.WARNING_THRESHOLD * 100),
      usage
    }
  }

  /**
   * 从 storage 读取数据
   * @param {string} key - 存储键名
   * @param {any} defaultValue - 默认值
   * @returns {any} 读取的数据或默认值
   */
  get(key, defaultValue = null) {
    try {
      const data = wx.getStorageSync(key)
      return data !== '' ? data : defaultValue
    } catch (error) {
      console.error(`Storage get error for key "${key}":`, error)
      return defaultValue
    }
  }

  /**
   * 删除 storage 中的数据
   * @param {string} key - 存储键名
   * @returns {Object} {success: boolean, error?: string}
   */
  remove(key) {
    try {
      wx.removeStorageSync(key)
      return { success: true }
    } catch (error) {
      console.error(`Storage remove error for key "${key}":`, error)
      return { 
        success: false, 
        error: error.message || '删除失败'
      }
    }
  }

  /**
   * 清空所有数据
   * @returns {Object} {success: boolean, error?: string}
   */
  clear() {
    try {
      wx.clearStorageSync()
      return { success: true }
    } catch (error) {
      console.error('Storage clear error:', error)
      return { 
        success: false, 
        error: error.message || '清空失败'
      }
    }
  }

  /**
   * 获取存储空间使用情况
   * @returns {Object} {used: number, limit: number, keys: string[]}
   */
  getStorageInfo() {
    try {
      const info = wx.getStorageInfoSync()
      return {
        used: info.currentSize, // KB
        limit: info.limitSize,  // KB
        keys: info.keys || []
      }
    } catch (error) {
      console.error('Get storage info error:', error)
      return {
        used: 0,
        limit: 10240, // 默认 10MB
        keys: []
      }
    }
  }

  /**
   * 检查存储空间是否充足
   * @param {number} threshold - 使用率阈值（0-1），默认0.9即90%
   * @returns {boolean} true表示空间充足
   */
  hasEnoughSpace(threshold = 0.9) {
    const info = this.getStorageInfo()
    const usageRate = info.used / info.limit
    return usageRate < threshold
  }

  /**
   * 获取存储空间使用百分比
   * @returns {number} 使用百分比（0-100）
   */
  getUsagePercentage() {
    const info = this.getStorageInfo()
    return Math.round((info.used / info.limit) * 100)
  }

  /**
   * 估算数据大小
   * @param {*} data - 数据
   * @returns {number} 大小（KB）
   */
  estimateSize(data) {
    try {
      const str = JSON.stringify(data)
      // 估算：1个字符约2字节（中文）
      return str.length * 2 / 1024
    } catch {
      return 0
    }
  }

  /**
   * 禁用备份（用于批量操作）
   */
  disableBackup() {
    this.backupEnabled = false
  }

  /**
   * 启用备份
   */
  enableBackup() {
    this.backupEnabled = true
  }
}

// 创建单例实例
const storageService = new StorageService()

module.exports = storageService
