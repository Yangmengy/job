// pages/statistics/statistics.js
const statisticsService = require('../../services/statisticsService')
const jobService = require('../../services/jobService')
const checkInService = require('../../services/checkInService')

const app = getApp()

Page({
  data: {
    overview: {
      totalApps: 0,
      interviewCount: 0,
      passRate: 0,
      offerCount: 0
    },
    statusDistribution: [],
    channelDistribution: [],
    typeDistribution: [],
    checkInTrend: []
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const totalApps = statisticsService.getTotalApplications()
    const interviewCount = statisticsService.getInterviewCount()
    const passRate = statisticsService.getInterviewPassRate()
    const offerCount = statisticsService.getOfferCount()

    this.setData({
      overview: { totalApps, interviewCount, passRate, offerCount }
    })

    // 状态分布
    this.loadStatusDistribution()
    // 渠道分布
    this.loadChannelDistribution()
    // 类型分布
    this.loadTypeDistribution()
    // 打卡趋势
    this.loadCheckInTrend()
  },

  loadStatusDistribution() {
    const jobs = jobService.getAllJobs()
    const allStatuses = [
      app.globalData.JOB_STATUS.PENDING,
      app.globalData.JOB_STATUS.APPLIED,
      app.globalData.JOB_STATUS.SCREENING,
      app.globalData.JOB_STATUS.INTERVIEW_SCHEDULED,
      app.globalData.JOB_STATUS.INTERVIEWING,
      app.globalData.JOB_STATUS.PASSED,
      app.globalData.JOB_STATUS.REJECTED,
      app.globalData.JOB_STATUS.ABANDONED
    ]

    const statusCount = {}
    jobs.forEach(j => {
      statusCount[j.status] = (statusCount[j.status] || 0) + 1
    })

    const colorMap = {
      '待投递': 'bar-pending',
      '已投递': 'bar-applied',
      '简历筛选中': 'bar-screening',
      '待面试': 'bar-interview-scheduled',
      '面试中': 'bar-interviewing',
      '已通过': 'bar-passed',
      '已拒绝': 'bar-rejected',
      '已放弃': 'bar-abandoned'
    }

    const maxCount = Math.max(...Object.values(statusCount), 1)

    const distribution = allStatuses.map(status => ({
      name: status,
      count: statusCount[status] || 0,
      percent: Math.round(((statusCount[status] || 0) / maxCount) * 100),
      colorClass: colorMap[status] || 'bar-pending'
    }))

    this.setData({ statusDistribution: distribution })
  },

  loadChannelDistribution() {
    const jobs = jobService.getAllJobs()
    const channelCount = {}
    jobs.forEach(j => {
      if (j.channel) {
        channelCount[j.channel] = (channelCount[j.channel] || 0) + 1
      }
    })

    const total = Object.values(channelCount).reduce((a, b) => a + b, 0) || 1
    const distribution = Object.entries(channelCount)
      .map(([name, count]) => ({
        name,
        count,
        percent: Math.round((count / total) * 100)
      }))
      .sort((a, b) => b.count - a.count)

    this.setData({ channelDistribution: distribution })
  },

  loadTypeDistribution() {
    const jobs = jobService.getAllJobs()
    const typeCount = {}
    jobs.forEach(j => {
      if (j.type) {
        typeCount[j.type] = (typeCount[j.type] || 0) + 1
      }
    })

    const maxCount = Math.max(...Object.values(typeCount), 1)
    const distribution = Object.entries(typeCount)
      .map(([name, count]) => ({
        name,
        count,
        percent: Math.round((count / maxCount) * 100)
      }))
      .sort((a, b) => b.count - a.count)

    this.setData({ typeDistribution: distribution })
  },

  loadCheckInTrend() {
    const allCheckIns = checkInService.getAllCheckIns()
    const trend = []

    for (let i = 13; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      const count = allCheckIns.filter(c => c.date === dateStr).length

      trend.push({
        date: `${d.getMonth() + 1}/${d.getDate()}`,
        count,
        height: Math.max(count * 30, 8)
      })
    }

    this.setData({ checkInTrend: trend })
  }
})
