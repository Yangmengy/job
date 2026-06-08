// services/checkInService.js - 打卡管理服务

const storageService = require('./storageService')
const validationService = require('./validationService')
const { generateCheckInId } = require('../utils/idGenerator')
const { getTodayDate, calculateContinuousDays, formatDate } = require('../utils/dateUtils')

const app = getApp()

/**
 * 打卡管理服务
 */
class CheckInService {
  /**
   * 获取 storage key
   */
  getStorageKey() {
    return app.globalData.STORAGE_KEYS.CHECK_INS
  }

  /**
   * 创建打卡记录
   * @param {Object} checkInData - 打卡数据 {date, summary, applyCount, interviewCount}
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  createCheckIn(checkInData) {
    // 设置默认值
    const data = {
      date: checkInData.date || getTodayDate(),
      summary: checkInData.summary || '',
      applyCount: checkInData.applyCount || 0,
      interviewCount: checkInData.interviewCount || 0
    }

    // 数据验证
    const validation = validationService.validateCheckIn(data)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors[0].message,
        errors: validation.errors
      }
    }

    // 检查当天是否已打卡
    const existingCheckIn = this.getCheckInByDate(data.date)
    if (existingCheckIn) {
      return {
        success: false,
        error: '今天已经打卡过了'
      }
    }

    // 生成完整的打卡记录
    const checkIn = {
      id: generateCheckInId(),
      ...data,
      createTime: Date.now()
    }

    // 保存到 storage
    const checkIns = this.getAllCheckIns()
    checkIns.push(checkIn)
    
    const saveResult = storageService.save(this.getStorageKey(), checkIns)
    if (!saveResult.success) {
      return {
        success: false,
        error: '保存失败，请重试'
      }
    }

    return {
      success: true,
      data: checkIn
    }
  }

  /**
   * 检查今天是否已打卡
   * @returns {boolean}
   */
  hasTodayCheckIn() {
    const today = getTodayDate()
    return this.getCheckInByDate(today) !== null
  }

  /**
   * 根据日期获取打卡记录
   * @param {string} date - 日期 YYYY-MM-DD
   * @returns {Object|null}
   */
  getCheckInByDate(date) {
    const checkIns = this.getAllCheckIns()
    return checkIns.find(c => c.date === date) || null
  }

  /**
   * 获取所有打卡记录
   * @returns {Array} 打卡记录列表
   */
  getAllCheckIns() {
    return storageService.get(this.getStorageKey(), [])
  }

  /**
   * 计算连续打卡天数
   * @returns {number} 连续打卡天数
   */
  getContinuousCheckInDays() {
    const checkIns = this.getAllCheckIns()
    
    if (checkIns.length === 0) {
      return 0
    }

    // 提取所有打卡日期
    const dates = checkIns.map(c => c.date)
    
    // 使用工具函数计算连续天数
    return calculateContinuousDays(dates)
  }

  /**
   * 获取总打卡天数
   * @returns {number}
   */
  getTotalCheckInDays() {
    return this.getAllCheckIns().length
  }

  /**
   * 获取打卡日历数据（按月）
   * @param {string} yearMonth - 年月格式 "YYYY-MM"
   * @returns {string[]} 已打卡日期列表
   */
  getCheckInCalendar(yearMonth) {
    const checkIns = this.getAllCheckIns()
    
    // 筛选指定月份的打卡记录
    return checkIns
      .filter(c => c.date.startsWith(yearMonth))
      .map(c => c.date)
      .sort()
  }

  /**
   * 获取最近N天的打卡记录
   * @param {number} days - 天数
   * @returns {Array}
   */
  getRecentCheckIns(days = 7) {
    const checkIns = this.getAllCheckIns()
    
    // 按日期倒序排序
    const sorted = checkIns.sort((a, b) => b.date.localeCompare(a.date))
    
    return sorted.slice(0, days)
  }

  /**
   * 获取打卡统计数据
   * @returns {Object} {totalDays, continuousDays, todayChecked, thisWeekCount, thisMonthCount}
   */
  getCheckInStatistics() {
    const checkIns = this.getAllCheckIns()
    const today = getTodayDate()
    
    // 本周打卡数
    const thisWeekStart = new Date()
    thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay())
    const thisWeekStartStr = formatDate(thisWeekStart)
    const thisWeekCount = checkIns.filter(c => c.date >= thisWeekStartStr).length
    
    // 本月打卡数
    const thisMonth = today.substring(0, 7) // YYYY-MM
    const thisMonthCount = checkIns.filter(c => c.date.startsWith(thisMonth)).length
    
    return {
      totalDays: this.getTotalCheckInDays(),
      continuousDays: this.getContinuousCheckInDays(),
      todayChecked: this.hasTodayCheckIn(),
      thisWeekCount,
      thisMonthCount
    }
  }

  /**
   * 删除打卡记录
   * @param {string} checkInId - 打卡记录ID
   * @returns {Object} {success: boolean, error?: string}
   */
  deleteCheckIn(checkInId) {
    const checkIns = this.getAllCheckIns()
    const index = checkIns.findIndex(c => c.id === checkInId)
    
    if (index === -1) {
      return {
        success: false,
        error: '打卡记录不存在'
      }
    }

    checkIns.splice(index, 1)
    
    const saveResult = storageService.save(this.getStorageKey(), checkIns)
    if (!saveResult.success) {
      return {
        success: false,
        error: '删除失败，请重试'
      }
    }

    return { success: true }
  }

  /**
   * 获取打卡记录详情
   * @param {string} checkInId - 打卡记录ID
   * @returns {Object|null}
   */
  getCheckInById(checkInId) {
    const checkIns = this.getAllCheckIns()
    return checkIns.find(c => c.id === checkInId) || null
  }
}

// 创建单例实例
const checkInService = new CheckInService()

module.exports = checkInService
