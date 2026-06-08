// pages/job-detail/job-detail.js
const jobService = require('../../services/jobService')
const interviewService = require('../../services/interviewService')

Page({
  data: {
    job: null,
    statusClass: '',
    relatedInterviews: [],
    resultClassMap: {
      '待定': 'result-pending',
      '通过': 'result-pass',
      '未通过': 'result-fail'
    },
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

  onLoad(options) {
    if (options.id) {
      this.jobId = options.id
      this.loadJob()
    }
  },

  onShow() {
    if (this.jobId) {
      this.loadJob()
    }
  },

  loadJob() {
    const job = jobService.getJobById(this.jobId)
    if (job) {
      const statusClass = this.data.statusClassMap[job.status] || ''

      // 获取关联面试记录
      const relatedInterviews = interviewService.getInterviewsByJobId(this.jobId) || []

      // 格式化面试日期
      relatedInterviews.forEach(iv => {
        if (iv.interviewDate) {
          const parts = iv.interviewDate.split('-')
          if (parts.length === 3) {
            iv.interviewDate = `${parts[1]}-${parts[2]}`
          }
        }
      })

      this.setData({ job, statusClass, relatedInterviews })
    } else {
      wx.showToast({ title: '岗位不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  onInterviewDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/interview-detail/interview-detail?id=' + id })
  },

  onAddInterview() {
    wx.navigateTo({
      url: '/pages/interview-edit/interview-edit?jobId=' + this.jobId
    })
  },

  onEdit() {
    wx.navigateTo({ url: '/pages/job-edit/job-edit?id=' + this.jobId })
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后将同时移除关联的面试记录，此操作不可撤销。',
      confirmColor: '#f5222d',
      success: (res) => {
        if (res.confirm) {
          const result = jobService.deleteJob(this.jobId)
          if (result.success) {
            wx.showToast({ 
              title: '已删除', 
              icon: 'success',
              duration: 1500
            })
            
            // 延迟返回，并刷新上一页
            setTimeout(() => {
              wx.navigateBack({
                success: () => {
                  // 获取页面栈，刷新上一页
                  const pages = getCurrentPages()
                  if (pages.length >= 2) {
                    const prevPage = pages[pages.length - 2]
                    // 如果上一页有 loadJobs 方法，调用它刷新数据
                    if (prevPage && typeof prevPage.loadJobs === 'function') {
                      prevPage.loadJobs()
                    }
                  }
                }
              })
            }, 1500)
          } else {
            wx.showToast({ title: result.error, icon: 'none' })
          }
        }
      }
    })
  }
})
