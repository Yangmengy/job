// pages/job-edit/job-edit.js
const jobService = require('../../services/jobService')

const app = getApp()

Page({
  data: {
    isEdit: false,
    editId: '',

    form: {
      companyName: '',
      position: '',
      type: '',
      priority: '中',
      status: '待投递',
      location: '',
      salary: '',
      applyDate: '',
      channel: '',
      description: '',
      notes: ''
    },

    jobTypes: app.globalData.JOB_TYPES,
    priorities: app.globalData.PRIORITIES,
    channels: app.globalData.APPLY_CHANNELS,

    statusOptions: [
      { label: '待投递', value: '待投递' },
      { label: '已投递', value: '已投递' },
      { label: '简历筛选中', value: '简历筛选中' },
      { label: '待面试', value: '待面试' },
      { label: '面试中', value: '面试中' },
      { label: '已通过', value: '已通过' },
      { label: '已拒绝', value: '已拒绝' },
      { label: '已放弃', value: '已放弃' }
    ]
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, editId: options.id })
      this.loadJob(options.id)
      wx.setNavigationBarTitle({ title: '编辑岗位' })
    } else {
      wx.setNavigationBarTitle({ title: '添加岗位' })
    }
  },

  loadJob(id) {
    const job = jobService.getJobById(id)
    if (job) {
      this.setData({
        form: {
          companyName: job.companyName || '',
          position: job.position || '',
          type: job.type || '',
          priority: job.priority || '中',
          status: job.status || '待投递',
          location: job.location || '',
          salary: job.salary || '',
          applyDate: job.applyDate || '',
          channel: job.channel || '',
          description: job.description || '',
          notes: job.notes || ''
        }
      })
    }
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      ['form.' + field]: value
    })
  },

  onOptionSelect(e) {
    const { field, value } = e.currentTarget.dataset
    this.setData({
      ['form.' + field]: value
    })
  },

  onDateChange(e) {
    this.setData({
      'form.applyDate': e.detail.value
    })
  },

  onSubmit() {
    const form = this.data.form

    // 基础验证
    if (!form.companyName.trim()) {
      wx.showToast({ title: '请输入公司名称', icon: 'none' })
      return
    }
    if (!form.position.trim()) {
      wx.showToast({ title: '请输入岗位名称', icon: 'none' })
      return
    }
    if (!form.type) {
      wx.showToast({ title: '请选择岗位类型', icon: 'none' })
      return
    }
    if (!form.priority) {
      wx.showToast({ title: '请选择优先级', icon: 'none' })
      return
    }

    let result

    if (this.data.isEdit) {
      result = jobService.updateJob(this.data.editId, form)
    } else {
      result = jobService.createJob(form)
    }

    if (result.success) {
      wx.showToast({
        title: this.data.isEdit ? '修改成功' : '添加成功',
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
      wx.showToast({ title: result.error || '操作失败', icon: 'none' })
    }
  },

  onCancel() {
    wx.navigateBack()
  }
})
