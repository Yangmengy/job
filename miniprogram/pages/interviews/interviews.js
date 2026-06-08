// pages/interviews/interviews.js
const interviewService = require('../../services/interviewService')
const jobService = require('../../services/jobService')
const dateUtils = require('../../utils/dateUtils')

Page({
  data: {
    interviews: [],
    filteredInterviews: [],
    upcomingInterviews: [],
    activeFilter: 'all',

    filters: [
      { label: '全部', value: 'all' },
      { label: '待定', value: '待定' },
      { label: '通过', value: '通过' },
      { label: '未通过', value: '未通过' }
    ],

    resultClassMap: {
      '待定': 'result-pending',
      '通过': 'result-pass',
      '未通过': 'result-fail'
    }
  },

  onShow() {
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData()
    wx.stopPullDownRefresh()
  },

  loadData() {
    const allInterviews = interviewService.getAllInterviews()
    const allJobs = jobService.getAllJobs()
    const jobMap = {}
    allJobs.forEach(j => { jobMap[j.id] = j })

    const today = dateUtils.getTodayDate()

    const enriched = allInterviews.map(iv => {
      const job = jobMap[iv.jobId] || {}
      return {
        ...iv,
        companyName: job.companyName || '未知公司',
        position: job.position || '',
        dateDisplay: this.formatDateDisplay(iv.interviewDate),
        resultClass: this.data.resultClassMap[iv.result] || ''
      }
    }).sort((a, b) => {
      // 按面试日期降序
      return (b.interviewDate || '').localeCompare(a.interviewDate || '')
    })

    // 即将面试（未来3天内且结果为待定）
    const upcoming = enriched.filter(iv => {
      return iv.result === '待定' && iv.interviewDate >= today
    }).slice(0, 5)

    this.setData({
      interviews: enriched,
      upcomingInterviews: upcoming
    })
    this.applyFilter()
  },

  formatDateDisplay(dateStr) {
    if (!dateStr) return ''
    
    // 如果是时间戳（数字），转换为日期字符串
    if (typeof dateStr === 'number') {
      const date = new Date(dateStr)
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${month}/${day}`
    }
    
    // 如果是字符串格式 YYYY-MM-DD
    if (typeof dateStr === 'string') {
      const parts = dateStr.split('-')
      if (parts.length === 3) {
        return parts[1] + '/' + parts[2]
      }
      return dateStr
    }
    
    return ''
  },

  applyFilter() {
    let filtered = [...this.data.interviews]

    if (this.data.activeFilter !== 'all') {
      filtered = filtered.filter(iv => iv.result === this.data.activeFilter)
    }

    this.setData({ filteredInterviews: filtered })
  },

  onFilter(e) {
    const value = e.currentTarget.dataset.value
    this.setData({ activeFilter: value }, () => this.applyFilter())
  },

  onDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/interview-detail/interview-detail?id=' + id })
  },

  onLongPress(e) {
    const id = e.currentTarget.dataset.id
    wx.showActionSheet({
      itemList: ['编辑', '删除'],
      success: (res) => {
        if (res.tapIndex === 0) {
          wx.navigateTo({ url: '/pages/interview-edit/interview-edit?id=' + id })
        } else if (res.tapIndex === 1) {
          this.deleteInterview(id)
        }
      }
    })
  },

  deleteInterview(id) {
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复。',
      confirmColor: '#f5222d',
      success: (res) => {
        if (res.confirm) {
          const result = interviewService.deleteInterview(id)
          if (result.success) {
            wx.showToast({ title: '已删除', icon: 'success' })
            this.loadData()
          } else {
            wx.showToast({ title: result.error, icon: 'none' })
          }
        }
      }
    })
  },

  onAdd() {
    wx.navigateTo({ url: '/pages/interview-edit/interview-edit' })
  }
})
