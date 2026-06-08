// pages/jobs/jobs.js
const jobService = require('../../services/jobService')

Page({
  data: {
    jobs: [],
    filteredJobs: [],
    activeStatus: '-1',
    searchKeyword: '',
    sortOrder: 'time', // 'time' | 'priority'

    statusFilters: [
      { label: '全部', value: '-1' },
      { label: '待投递', value: '待投递' },
      { label: '已投递', value: '已投递' },
      { label: '筛选中', value: '简历筛选中' },
      { label: '待面试', value: '待面试' },
      { label: '面试中', value: '面试中' },
      { label: '已通过', value: '已通过' },
      { label: '已拒绝', value: '已拒绝' }
    ],

    statusClassMap: {
      '待投递': 'status-pending',
      '已投递': 'status-applied',
      '简历筛选中': 'status-screening',
      '待面试': 'status-interview-scheduled',
      '面试中': 'status-interviewing',
      '已通过': 'status-passed',
      '已拒绝': 'status-rejected',
      '已放弃': 'status-abandoned'
    }
  },

  onShow() {
    this.loadJobs()
  },

  onPullDownRefresh() {
    this.loadJobs()
    wx.stopPullDownRefresh()
  },

  loadJobs() {
    const jobs = jobService.getAllJobs()

    // 格式化日期
    const formattedJobs = jobs.map(job => ({
      ...job,
      applyDate: this.formatShortDate(job.applyDate),
      createTime: this.formatShortDate(job.createTime)
    }))

    this.setData({ jobs: formattedJobs })
    this.applyFilters()
  },

  formatShortDate(dateStr) {
    if (!dateStr) return ''
    
    // 如果是时间戳（数字），转换为日期字符串
    if (typeof dateStr === 'number') {
      const date = new Date(dateStr)
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${month}-${day}`
    }
    
    // 如果是字符串格式 YYYY-MM-DD
    if (typeof dateStr === 'string') {
      const parts = dateStr.split('-')
      if (parts.length === 3) {
        return `${parts[1]}-${parts[2]}`
      }
      return dateStr
    }
    
    return ''
  },

  applyFilters() {
    let filtered = [...this.data.jobs]

    // 状态筛选
    if (this.data.activeStatus !== '-1') {
      filtered = filtered.filter(j => j.status === this.data.activeStatus)
    }

    // 搜索
    if (this.data.searchKeyword) {
      const keyword = this.data.searchKeyword.toLowerCase()
      filtered = filtered.filter(j =>
        (j.companyName && j.companyName.toLowerCase().includes(keyword)) ||
        (j.position && j.position.toLowerCase().includes(keyword))
      )
    }

    // 排序
    if (this.data.sortOrder === 'time') {
      // 按投递时间降序
      filtered.sort((a, b) => {
        const dateA = a.updateTime || a.createTime || 0
        const dateB = b.updateTime || b.createTime || 0
        return dateB - dateA
      })
    } else {
      // 按优先级排序
      const priorityOrder = { '高': 0, '中': 1, '低': 2 }
      filtered.sort((a, b) => {
        return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1)
      })
    }

    this.setData({ filteredJobs: filtered })
  },

  onFilterStatus(e) {
    const value = e.currentTarget.dataset.value
    this.setData({ activeStatus: value }, () => this.applyFilters())
  },

  onSearch(e) {
    this.setData({ searchKeyword: e.detail.value }, () => this.applyFilters())
  },

  onToggleSort() {
    const newOrder = this.data.sortOrder === 'time' ? 'priority' : 'time'
    this.setData({ sortOrder: newOrder }, () => this.applyFilters())
  },

  onJobDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/job-detail/job-detail?id=' + id })
  },

  onLongPress(e) {
    const id = e.currentTarget.dataset.id
    wx.showActionSheet({
      itemList: ['编辑', '删除'],
      success: (res) => {
        if (res.tapIndex === 0) {
          wx.navigateTo({ url: '/pages/job-edit/job-edit?id=' + id })
        } else if (res.tapIndex === 1) {
          this.deleteJob(id)
        }
      }
    })
  },

  deleteJob(id) {
    wx.showModal({
      title: '确认删除',
      content: '删除后将同时移除关联的面试记录，该操作不可撤销。',
      confirmColor: '#f5222d',
      success: (res) => {
        if (res.confirm) {
          const result = jobService.deleteJob(id)
          if (result.success) {
            wx.showToast({ title: '已删除', icon: 'success' })
            this.loadJobs()
          } else {
            wx.showToast({ title: result.error, icon: 'none' })
          }
        }
      }
    })
  },

  onAddJob() {
    wx.navigateTo({ url: '/pages/job-edit/job-edit' })
  }
})
