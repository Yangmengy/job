// services/statisticsService.js - 数据统计服务

const jobService = require('./jobService')
const interviewService = require('./interviewService')
const checkInService = require('./checkInService')
const { formatDate } = require('../utils/dateUtils')

const app = getApp()

/**
 * 数据统计服务
 */
class StatisticsService {
  /**
   * 计算总投递数量
   * @returns {number} 总投递数（status不为待投递的数量）
   */
  getTotalApplications() {
    const jobs = jobService.getAllJobs()
    return jobs.filter(job => job.status !== app.globalData.JOB_STATUS.PENDING).length
  }

  /**
   * 计算获得面试数量
   * @returns {number} 获得面试数（status为待面试/面试中/已通过）
   */
  getInterviewCount() {
    const jobs = jobService.getAllJobs()
    const interviewStatuses = [
      app.globalData.JOB_STATUS.INTERVIEW_SCHEDULED,
      app.globalData.JOB_STATUS.INTERVIEWING,
      app.globalData.JOB_STATUS.PASSED
    ]
    return jobs.filter(job => interviewStatuses.includes(job.status)).length
  }

  /**
   * 计算面试通过率
   * @returns {number} 通过率百分比（保留1位小数）
   */
  getInterviewPassRate() {
    const interviewCount = this.getInterviewCount()
    if (interviewCount === 0) {
      return 0
    }

    const jobs = jobService.getAllJobs()
    const passedCount = jobs.filter(job => 
      job.status === app.globalData.JOB_STATUS.PASSED
    ).length

    return Math.round((passedCount / interviewCount) * 1000) / 10
  }

  /**
   * 计算offer数量
   * @returns {number}
   */
  getOfferCount() {
    const jobs = jobService.getAllJobs()
    return jobs.filter(job => job.status === app.globalData.JOB_STATUS.PASSED).length
  }

  /**
   * 获取状态分布统计
   * @returns {Object} {status: count}
   */
  getStatusDistribution() {
    return jobService.getStatusCounts()
  }

  /**
   * 获取投递趋势数据
   * @param {string} period - 统计周期 'week' | 'month'
   * @returns {Array} [{date, count}]
   */
  getApplicationTrend(period = 'week') {
    const jobs = jobService.getAllJobs()
    const trendData = {}

    jobs.forEach(job => {
      if (!job.applyDate) return

      let key
      if (period === 'week') {
        // 按周统计（取周一日期）
        const date = new Date(job.applyDate)
        const day = date.getDay()
        const diff = date.getDate() - day + (day === 0 ? -6 : 1) // 调整到周一
        const monday = new Date(date.setDate(diff))
        key = formatDate(monday)
      } else {
        // 按月统计
        key = job.applyDate.substring(0, 7) // YYYY-MM
      }

      trendData[key] = (trendData[key] || 0) + 1
    })

    // 转换为数组并排序
    const result = Object.entries(trendData)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))

    // 如果是按周统计，只保留最近12周
    if (period === 'week' && result.length > 12) {
      return result.slice(-12)
    }

    // 如果是按月统计，只保留最近6个月
    if (period === 'month' && result.length > 6) {
      return result.slice(-6)
    }

    return result
  }

  /**
   * 获取投递渠道效果分析
   * @returns {Array} [{channel, total, interviewCount, rate}]
   */
  getChannelEffectiveness() {
    const jobs = jobService.getAllJobs()
    const channelData = {}

    const interviewStatuses = [
      app.globalData.JOB_STATUS.INTERVIEW_SCHEDULED,
      app.globalData.JOB_STATUS.INTERVIEWING,
      app.globalData.JOB_STATUS.PASSED
    ]

    jobs.forEach(job => {
      const channel = job.channel || '其他'
      
      if (!channelData[channel]) {
        channelData[channel] = {
          channel,
          total: 0,
          interviewCount: 0,
          rate: 0
        }
      }

      channelData[channel].total++
      
      if (interviewStatuses.includes(job.status)) {
        channelData[channel].interviewCount++
      }
    })

    // 计算转化率
    Object.values(channelData).forEach(data => {
      if (data.total > 0) {
        data.rate = Math.round((data.interviewCount / data.total) * 1000) / 10
      }
    })

    // 转换为数组并按总数排序
    return Object.values(channelData).sort((a, b) => b.total - a.total)
  }

  /**
   * 获取岗位类型分布
   * @returns {Array} [{type, count}]
   */
  getJobTypeDistribution() {
    const jobs = jobService.getAllJobs()
    const typeData = {}

    jobs.forEach(job => {
      const type = job.type || '未分类'
      typeData[type] = (typeData[type] || 0) + 1
    })

    return Object.entries(typeData)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
  }

  /**
   * 获取优先级分布
   * @returns {Object} {高: number, 中: number, 低: number}
   */
  getPriorityDistribution() {
    const jobs = jobService.getAllJobs()
    const distribution = { '高': 0, '中': 0, '低': 0 }

    jobs.forEach(job => {
      if (distribution[job.priority] !== undefined) {
        distribution[job.priority]++
      }
    })

    return distribution
  }

  /**
   * 获取完整的数据概览
   * @returns {Object} 所有统计数据
   */
  getOverview() {
    const checkInStats = checkInService.getCheckInStatistics()
    const interviewStats = interviewService.getInterviewStatistics()

    return {
      // 投递统计
      totalApplications: this.getTotalApplications(),
      interviewCount: this.getInterviewCount(),
      offerCount: this.getOfferCount(),
      interviewPassRate: this.getInterviewPassRate(),

      // 打卡统计
      checkIn: {
        totalDays: checkInStats.totalDays,
        continuousDays: checkInStats.continuousDays,
        todayChecked: checkInStats.todayChecked,
        thisWeekCount: checkInStats.thisWeekCount,
        thisMonthCount: checkInStats.thisMonthCount
      },

      // 面试统计
      interview: {
        total: interviewStats.total,
        upcoming: interviewStats.upcoming,
        pending: interviewStats.pending,
        passed: interviewStats.passed,
        failed: interviewStats.failed
      },

      // 状态分布
      statusDistribution: this.getStatusDistribution(),

      // 投递渠道效果
      channelEffectiveness: this.getChannelEffectiveness()
    }
  }

  /**
   * 获取图表数据（用于首页和统计页）
   * @returns {Object}
   */
  getChartData() {
    return {
      // 状态分布饼图数据
      statusPie: this.formatStatusForPieChart(),

      // 投递趋势折线图数据（按周）
      trendWeek: this.getApplicationTrend('week'),

      // 投递趋势折线图数据（按月）
      trendMonth: this.getApplicationTrend('month'),

      // 投递渠道柱状图数据
      channelBar: this.getChannelEffectiveness()
    }
  }

  /**
   * 格式化状态分布数据为饼图格式
   * @returns {Array} [{name, value}]
   */
  formatStatusForPieChart() {
    const distribution = this.getStatusDistribution()
    
    return Object.entries(distribution)
      .filter(([_, count]) => count > 0) // 过滤掉数量为0的
      .map(([status, count]) => ({
        name: status,
        value: count
      }))
  }

  /**
   * 获取时间范围内的统计
   * @param {string} startDate - 开始日期 YYYY-MM-DD
   * @param {string} endDate - 结束日期 YYYY-MM-DD
   * @returns {Object}
   */
  getStatsByDateRange(startDate, endDate) {
    const jobs = jobService.getAllJobs()
    
    const filtered = jobs.filter(job => {
      if (!job.applyDate) return false
      return job.applyDate >= startDate && job.applyDate <= endDate
    })

    const interviewStatuses = [
      app.globalData.JOB_STATUS.INTERVIEW_SCHEDULED,
      app.globalData.JOB_STATUS.INTERVIEWING,
      app.globalData.JOB_STATUS.PASSED
    ]

    return {
      totalApplications: filtered.length,
      interviewCount: filtered.filter(j => interviewStatuses.includes(j.status)).length,
      offerCount: filtered.filter(j => j.status === app.globalData.JOB_STATUS.PASSED).length
    }
  }

  /**
   * 检查是否有有效数据
   * @returns {boolean}
   */
  hasValidData() {
    const jobs = jobService.getAllJobs()
    return jobs.length > 0
  }
}

// 创建单例实例
const statisticsService = new StatisticsService()

module.exports = statisticsService
