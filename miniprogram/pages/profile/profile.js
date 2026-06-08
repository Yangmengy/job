// pages/profile/profile.js
const jobService = require('../../services/jobService')
const interviewService = require('../../services/interviewService')
const checkInService = require('../../services/checkInService')
const noteService = require('../../services/noteService')
const statisticsService = require('../../services/statisticsService')

Page({
  data: {
    userInfo: {},
    stats: {
      totalApps: 0,
      interviewCount: 0,
      streakDays: 0,
      offerCount: 0,
      totalJobs: 0,
      totalInterviews: 0,
      totalCheckIns: 0
    },
    noteCount: 0
  },

  onShow() {
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData()
    wx.stopPullDownRefresh()
  },

  loadData() {
    // 用户信息
    const userInfo = wx.getStorageSync('userInfo') || {}

    // 统计数据
    const totalApps = statisticsService.getTotalApplications()
    const interviewCount = statisticsService.getInterviewCount()
    const offerCount = statisticsService.getOfferCount()
    const streakResult = checkInService.getContinuousCheckInDays()

    const allJobs = jobService.getAllJobs()
    const allInterviews = interviewService.getAllInterviews()
    const allCheckIns = checkInService.getAllCheckIns()
    const allNotes = noteService.getAllNotes()

    this.setData({
      userInfo,
      noteCount: allNotes.length,
      stats: {
        totalApps,
        interviewCount,
        streakDays: streakResult,
        offerCount,
        totalJobs: allJobs.length,
        totalInterviews: allInterviews.length,
        totalCheckIns: allCheckIns.length
      }
    })
  },

  onEditProfile() {
    wx.navigateTo({ url: '/pages/settings/settings' })
  },

  onGoStatistics() {
    wx.navigateTo({ url: '/pages/statistics/statistics' })
  },

  onGoNotes() {
    wx.navigateTo({ url: '/pages/notes/notes' })
  },

  onGoDataManagement() {
    wx.navigateTo({ url: '/pages/data-management/data-management' })
  },

  onGoSettings() {
    wx.navigateTo({ url: '/pages/settings/settings' })
  }
})
