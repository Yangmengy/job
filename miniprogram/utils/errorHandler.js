// utils/errorHandler.js - 统一错误处理

const { STORAGE_KEYS } = require('../config/constants')
const { UI_CONFIG } = require('../config/constants')

/**
 * 错误类型枚举
 */
const ErrorType = {
  BUSINESS: 'business',      // 业务错误（用户输入等）
  SYSTEM: 'system',          // 系统错误（存储失败等）
  NETWORK: 'network',        // 网络错误
  VALIDATION: 'validation'   // 验证错误
}

/**
 * 统一错误处理器
 */
class ErrorHandler {
  /**
   * 处理业务错误
   * @param {Error|string} error - 错误对象或错误信息
   * @param {string} context - 错误上下文
   */
  handleBusinessError(error, context = '') {
    const message = typeof error === 'string' ? error : error.message
    
    console.error(`[Business Error] ${context}:`, error)
    
    wx.showToast({
      title: message || '操作失败',
      icon: 'none',
      duration: UI_CONFIG.TOAST_DURATION
    })
    
    this.log(error, ErrorType.BUSINESS, context)
  }

  /**
   * 处理系统错误
   * @param {Error|string} error - 错误对象或错误信息
   * @param {string} context - 错误上下文
   */
  handleSystemError(error, context = '') {
    const message = typeof error === 'string' ? error : error.message
    
    console.error(`[System Error] ${context}:`, error)
    
    wx.showModal({
      title: '系统错误',
      content: '遇到了一些问题，请稍后重试',
      showCancel: false,
      confirmText: '知道了'
    })
    
    this.log(error, ErrorType.SYSTEM, context)
  }

  /**
   * 处理验证错误
   * @param {Array} errors - 验证错误数组
   */
  handleValidationErrors(errors) {
    if (!errors || errors.length === 0) return
    
    const message = errors.map(e => e.message).join('\n')
    
    wx.showModal({
      title: '数据验证失败',
      content: message,
      showCancel: false,
      confirmText: '知道了'
    })
    
    this.log(errors, ErrorType.VALIDATION, '数据验证')
  }

  /**
   * 处理网络错误
   * @param {Error} error - 错误对象
   * @param {string} context - 错误上下文
   */
  handleNetworkError(error, context = '') {
    console.error(`[Network Error] ${context}:`, error)
    
    wx.showToast({
      title: '网络连接失败，请检查网络',
      icon: 'none',
      duration: UI_CONFIG.TOAST_DURATION_LONG
    })
    
    this.log(error, ErrorType.NETWORK, context)
  }

  /**
   * 静默处理错误（只记录日志，不提示用户）
   * @param {Error|string} error - 错误对象或错误信息
   * @param {string} context - 错误上下文
   */
  handleSilent(error, context = '') {
    console.warn(`[Silent Error] ${context}:`, error)
    this.log(error, 'silent', context)
  }

  /**
   * 记录错误日志
   * @param {*} error - 错误信息
   * @param {string} type - 错误类型
   * @param {string} context - 错误上下文
   */
  log(error, type, context) {
    const errorLog = {
      type,
      context,
      message: typeof error === 'string' ? error : error.message,
      stack: error.stack || '',
      timestamp: Date.now(),
      userAgent: wx.getSystemInfoSync()
    }
    
    try {
      const logs = wx.getStorageSync(STORAGE_KEYS.ERROR_LOGS) || []
      logs.push(errorLog)
      
      // 只保留最近100条
      if (logs.length > 100) {
        logs.shift()
      }
      
      wx.setStorageSync(STORAGE_KEYS.ERROR_LOGS, logs)
    } catch (e) {
      console.error('无法保存错误日志', e)
    }
  }

  /**
   * 获取错误日志
   * @param {number} limit - 获取数量
   * @returns {Array}
   */
  getLogs(limit = 50) {
    try {
      const logs = wx.getStorageSync(STORAGE_KEYS.ERROR_LOGS) || []
      return logs.slice(-limit)
    } catch (e) {
      console.error('无法读取错误日志', e)
      return []
    }
  }

  /**
   * 清空错误日志
   */
  clearLogs() {
    try {
      wx.removeStorageSync(STORAGE_KEYS.ERROR_LOGS)
    } catch (e) {
      console.error('无法清空错误日志', e)
    }
  }

  /**
   * 包装异步函数，自动处理错误
   * @param {Function} fn - 异步函数
   * @param {string} context - 错误上下文
   * @returns {Function}
   */
  wrap(fn, context) {
    return async (...args) => {
      try {
        return await fn(...args)
      } catch (error) {
        this.handleSystemError(error, context)
        throw error
      }
    }
  }
}

// 创建单例
const errorHandler = new ErrorHandler()

module.exports = {
  errorHandler,
  ErrorType
}
