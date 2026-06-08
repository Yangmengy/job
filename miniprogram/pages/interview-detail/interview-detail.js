// pages/interview-detail/interview-detail.js
const interviewService = require('../../services/interviewService')
const jobService = require('../../services/jobService')

Page({
  data: {
    interview: null,
    jobDetail: null,
    resultClass: '',
    resultClassMap: {
      '待定': 'result-pending',
      '通过': 'result-pass',
      '未通过': 'result-fail'
    }
  },

  onLoad(options) {
    if (options.id) {
      this.interviewId = options.id
      this.loadData()
    }
  },

  onShow() {
    if (this.interviewId) {
      this.loadData()
    }
  },

  loadData() {
    const result = interviewService.getInterviewById(this.interviewId)
    if (result && result.success) {
      const interview = result.data

      // 获取关联岗位信息
      let jobDetail = null
      if (interview.jobId) {
        const job = jobService.getJobById(interview.jobId)
        if (job) {
          jobDetail = job
          interview.companyName = job.companyName
          interview.position = job.position
        }
      }

      this.setData({
        interview,
        jobDetail,
        resultClass: this.data.resultClassMap[interview.result] || ''
      })
    } else {
      wx.showToast({ title: '记录不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  onGoJob() {
    if (this.data.jobDetail) {
      wx.navigateTo({
        url: '/pages/job-detail/job-detail?id=' + this.data.jobDetail.id
      })
    }
  },

  onEdit() {
    wx.navigateTo({
      url: '/pages/interview-edit/interview-edit?id=' + this.interviewId
    })
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复。',
      confirmColor: '#f5222d',
      success: (res) => {
        if (res.confirm) {
          const result = interviewService.deleteInterview(this.interviewId)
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
                    // 根据上一页类型调用相应的刷新方法
                    if (prevPage) {
                      if (typeof prevPage.loadInterviews === 'function') {
                        prevPage.loadInterviews()
                      } else if (typeof prevPage.loadData === 'function') {
                        prevPage.loadData()
                      }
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
