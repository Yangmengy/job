// utils/dateUtils.js - 日期处理工具

/**
 * 格式化日期为 YYYY-MM-DD
 * @param {Date|number} date - 日期对象或时间戳
 * @returns {string}
 */
function formatDate(date) {
  if (!date) return ''
  
  const d = date instanceof Date ? date : new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  
  return `${year}-${month}-${day}`
}

/**
 * 格式化日期时间为 YYYY-MM-DD HH:mm
 * @param {Date|number} date - 日期对象或时间戳
 * @returns {string}
 */
function formatDateTime(date) {
  if (!date) return ''
  
  const d = date instanceof Date ? date : new Date(date)
  const dateStr = formatDate(d)
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  
  return `${dateStr} ${hours}:${minutes}`
}

/**
 * 获取今天的日期字符串 YYYY-MM-DD
 * @returns {string}
 */
function getTodayDate() {
  return formatDate(new Date())
}

/**
 * 获取当前月份 YYYY-MM
 * @returns {string}
 */
function getCurrentMonth() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

/**
 * 解析日期字符串为Date对象
 * @param {string} dateStr - 日期字符串 YYYY-MM-DD 或 YYYY-MM-DD HH:mm
 * @returns {Date|null}
 */
function parseDate(dateStr) {
  if (!dateStr) return null
  
  // 替换空格为T，兼容iOS
  const isoStr = dateStr.replace(' ', 'T')
  const date = new Date(isoStr)
  
  return isNaN(date.getTime()) ? null : date
}

/**
 * 计算两个日期之间的天数差
 * @param {string} date1 - 日期1 YYYY-MM-DD
 * @param {string} date2 - 日期2 YYYY-MM-DD
 * @returns {number} 天数差（正数表示date1在date2之后）
 */
function getDaysDiff(date1, date2) {
  const d1 = new Date(date1)
  const d2 = new Date(date2)
  const diff = d1.getTime() - d2.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

/**
 * 检查是否为同一天
 * @param {string} date1 - 日期1 YYYY-MM-DD
 * @param {string} date2 - 日期2 YYYY-MM-DD
 * @returns {boolean}
 */
function isSameDay(date1, date2) {
  return date1 === date2
}

/**
 * 获取日期是星期几
 * @param {string} dateStr - 日期字符串 YYYY-MM-DD
 * @returns {string} 星期几
 */
function getWeekDay(dateStr) {
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']
  const date = new Date(dateStr)
  return `星期${weekDays[date.getDay()]}`
}

/**
 * 计算连续打卡天数
 * @param {string[]} checkInDates - 打卡日期数组，已排序
 * @returns {number} 连续天数
 */
function calculateContinuousDays(checkInDates) {
  if (!checkInDates || checkInDates.length === 0) {
    return 0
  }

  // 按日期倒序排序
  const sortedDates = [...checkInDates].sort((a, b) => b.localeCompare(a))
  
  // 如果今天没有打卡，连续天数为0
  const today = getTodayDate()
  if (sortedDates[0] !== today) {
    return 0
  }

  let continuousDays = 1
  
  for (let i = 1; i < sortedDates.length; i++) {
    const diff = getDaysDiff(sortedDates[i - 1], sortedDates[i])
    
    // 如果相差1天，说明连续
    if (diff === 1) {
      continuousDays++
    } else {
      // 不连续，停止计算
      break
    }
  }
  
  return continuousDays
}

/**
 * 检查日期是否在指定小时数内
 * @param {string} dateTimeStr - 日期时间字符串 YYYY-MM-DD HH:mm
 * @param {number} hours - 小时数
 * @returns {boolean}
 */
function isWithinHours(dateTimeStr, hours) {
  const targetDate = parseDate(dateTimeStr)
  if (!targetDate) return false
  
  const now = new Date()
  const diff = targetDate.getTime() - now.getTime()
  const hoursDiff = diff / (1000 * 60 * 60)
  
  return hoursDiff > 0 && hoursDiff <= hours
}

/**
 * 格式化相对时间（如：2小时前，3天前）
 * @param {Date|number} date - 日期对象或时间戳
 * @returns {string}
 */
function formatRelativeTime(date) {
  const d = date instanceof Date ? date : new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  
  if (days > 0) {
    return `${days}天前`
  } else if (hours > 0) {
    return `${hours}小时前`
  } else if (minutes > 0) {
    return `${minutes}分钟前`
  } else {
    return '刚刚'
  }
}

module.exports = {
  formatDate,
  formatDateTime,
  getTodayDate,
  getCurrentMonth,
  parseDate,
  getDaysDiff,
  isSameDay,
  getWeekDay,
  calculateContinuousDays,
  isWithinHours,
  formatRelativeTime
}
