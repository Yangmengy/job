// pages/home/home.js
const checkInService = require('../../services/checkInService')
const statisticsService = require('../../services/statisticsService')
const interviewService = require('../../services/interviewService')
const jobService = require('../../services/jobService')
const dateUtils = require('../../utils/dateUtils')
const { BUSINESS_CONFIG } = require('../../config/constants')

const MAX_DISPLAYED_INTERVIEWS = BUSINESS_CONFIG.MAX_DISPLAYED_INTERVIEWS || 3

Page({
  data: {
    todayDate: '',
    todayWeekday: '',
    todayChecked: false,
    todaySummary: '',
    todayApplyCount: 0,
    todayInterviewCount: 0,
    streakDays: 0,
    checkedDaysInMonth: 0,
    calendarData: [],
    overviewCards: [],
    upcomingInterviews: []
  },

  onShow() {
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData()
    wx.stopPullDownRefresh()
  },

  /**
   * 加载所有数据（主入口）
   */
  loadData() {
    this.loadDateInfo()
    this.loadCheckInStatus()
    this.loadStreakDays()
    this.loadCalendar()
    this.loadStatistics()
    this.loadUpcomingInterviews()
  },

  /**
   * 加载日期信息
   */
  loadDateInfo() {
    const todayStr = dateUtils.getTodayDate()
    const weekdays = ['日', '一', '二', '三', '四', '五', '六']
    const today = new Date()
    const weekday = weekdays[today.getDay()]

    this.setData({
      todayDate: dateUtils.formatDate(todayStr),
      todayWeekday: '星期' + weekday
    })
  },

  /**
   * 加载打卡状态
   */
  loadCheckInStatus() {
    const todayStr = dateUtils.getTodayDate()
    const todayCheckIn = checkInService.getCheckInByDate(todayStr)
    
    if (todayCheckIn) {
      this.setData({
        todayChecked: true,
        todaySummary: todayCheckIn.summary,
        todayApplyCount: todayCheckIn.applyCount,
        todayInterviewCount: todayCheckIn.interviewCount
      })
    } else {
      this.setData({
        todayChecked: false,
        todaySummary: '',
        todayApplyCount: 0,
        todayInterviewCount: 0
      })
    }
  },

  /**
   * 加载连续打卡天数
   */
  loadStreakDays() {
    const streakResult = checkInService.getContinuousCheckInDays()
    this.setData({ streakDays: streakResult })
  },

  /**
   * 加载日历数据
   */
  loadCalendar() {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const firstDayOfWeek = new Date(year, month, 1).getDay()

    const allCheckIns = checkInService.getAllCheckIns()
    const checkedDates = new Set(allCheckIns.map(c => c.date))
    const todayDate = dateUtils.getTodayDate()
    const todayDay = now.getDate()

    const calendarData = []

    // 填充上个月空白
    for (let i = 0; i < firstDayOfWeek; i++) {
      calendarData.push({ 
        day: '', 
        isChecked: false, 
        isToday: false, 
        isCurrentMonth: false 
      })
    }

    let monthCheckedCount = 0
    const yearMonth = `${year}-${String(month + 1).padStart(2, '0')}`

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${yearMonth}-${String(d).padStart(2, '0')}`
      const isChecked = checkedDates.has(dateStr)
      const isToday = dateStr === todayDate

      if (isChecked) monthCheckedCount++

      calendarData.push({
        day: d,
        isChecked,
        isToday,
        isCurrentMonth: true
      })
    }

    this.setData({
      calendarData,
      checkedDaysInMonth: monthCheckedCount
    })
  },

  /**
   * 加载数据概览
   */
  loadStatistics() {
    const totalApps = statisticsService.getTotalApplications()
    const interviewCount = statisticsService.getInterviewCount()
    const passRate = statisticsService.getInterviewPassRate()
    const offerCount = statisticsService.getOfferCount()

    this.setData({
      overviewCards: [
        { key: 'total', icon: '📮', value: totalApps, label: '总投递' },
        { key: 'interview', icon: '🎯', value: interviewCount, label: '获得面试' },
        { key: 'passRate', icon: '📈', value: passRate + '%', label: '面试通过率' },
        { key: 'offer', icon: '🏆', value: offerCount, label: '获得Offer' }
      ]
    })
  },

  /**
   * 加载即将到来的面试
   */
  loadUpcomingInterviews() {
    const upcoming = interviewService.getUpcomingInterviews()
    const jobMap = this._buildJobMap()

    const enrichedUpcoming = (upcoming || [])
      .slice(0, MAX_DISPLAYED_INTERVIEWS)
      .map(iv => {
        const job = jobMap[iv.jobId] || {}
        return {
          ...iv,
          companyName: job.companyName || '未知公司'
        }
      })

    this.setData({ upcomingInterviews: enrichedUpcoming })
  },

  /**
   * 构建岗位Map（用于快速查找）
   * @private
   */
  _buildJobMap() {
    const jobMap = {}
    const allJobs = jobService.getAllJobs()
    allJobs.forEach(j => { 
      jobMap[j.id] = j 
    })
    return jobMap
  },

  // 今日打卡
  onCheckIn() {
    wx.showModal({
      title: '今日打卡',
      editable: true,
      placeholderText: '记录今天的求职收获（选填）',
      confirmText: '打卡',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          const result = checkInService.createCheckIn({
            summary: res.content || ''
          })

          if (result.success) {
            wx.showToast({ title: '打卡成功', icon: 'success' })
            this.loadData()
          } else {
            wx.showToast({ title: result.error, icon: 'none' })
          }
        }
      }
    })
  },

  onAddJob() {
    wx.navigateTo({ url: '/pages/job-edit/job-edit' })
  },

  onAddInterview() {
    wx.navigateTo({ url: '/pages/interview-edit/interview-edit' })
  },

  onGoStatistics() {
    wx.navigateTo({ url: '/pages/statistics/statistics' })
  },

  onGoInterviews() {
    wx.switchTab({ url: '/pages/interviews/interviews' })
  },

  onGoNotes() {
    wx.navigateTo({ url: '/pages/notes/notes' })
  }
})
