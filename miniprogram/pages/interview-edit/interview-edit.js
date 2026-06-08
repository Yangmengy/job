// pages/interview-edit/interview-edit.js
const interviewService = require('../../services/interviewService')
const jobService = require('../../services/jobService')

const app = getApp()

Page({
  data: {
    isEdit: false,
    editId: '',
    preSelectedJobId: '',

    form: {
      jobId: '',
      interviewDate: '',
      round: '',
      format: '',
      interviewer: '',
      questions: [],
      result: '待定',
      selfEvaluation: '',
      improvement: '',
      notes: ''
    },

    rounds: app.globalData.INTERVIEW_ROUNDS,
    formats: app.globalData.INTERVIEW_FORMATS,
    results: app.globalData.INTERVIEW_RESULTS,
    jobOptions: [],
    selectedJobLabel: ''
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, editId: options.id })
      this.loadInterview(options.id)
      wx.setNavigationBarTitle({ title: '编辑面试' })
    } else {
      wx.setNavigationBarTitle({ title: '添加面试' })
    }

    if (options.jobId) {
      this.setData({ preSelectedJobId: options.jobId })
    }

    this.loadJobOptions()
  },

  loadJobOptions() {
    const jobs = jobService.getAllJobs()
    const options = [{ label: '不关联岗位', value: '' }, ...jobs.map(j => ({
      label: j.companyName + ' - ' + j.position,
      value: j.id
    }))]
    this.setData({ jobOptions: options })

    // 如果有预选岗位ID，自动设置
    if (this.data.preSelectedJobId && !this.data.isEdit) {
      const idx = options.findIndex(o => o.value === this.data.preSelectedJobId)
      if (idx >= 0) {
        this.setData({
          'form.jobId': this.data.preSelectedJobId,
          selectedJobLabel: options[idx].label
        })
      }
    }
  },

  loadInterview(id) {
    const result = interviewService.getInterviewById(id)
    if (result && result.success) {
      const iv = result.data
      this.setData({
        form: {
          jobId: iv.jobId || '',
          interviewDate: iv.interviewDate || '',
          round: iv.round || '',
          format: iv.format || '',
          interviewer: iv.interviewer || '',
          questions: iv.questions || [],
          result: iv.result || '待定',
          selfEvaluation: iv.selfEvaluation || '',
          improvement: iv.improvement || '',
          notes: iv.notes || ''
        }
      })

      // 设置关联岗位标签
      if (iv.jobId) {
        const job = jobService.getJobById(iv.jobId)
        if (job) {
          this.setData({
            selectedJobLabel: job.companyName + ' - ' + job.position
          })
        }
      }
    }
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ ['form.' + field]: e.detail.value })
  },

  onOptionSelect(e) {
    const { field, value } = e.currentTarget.dataset
    this.setData({ ['form.' + field]: value })
  },

  onDateChange(e) {
    this.setData({ 'form.interviewDate': e.detail.value })
  },

  onJobChange(e) {
    const idx = e.detail.value
    const option = this.data.jobOptions[idx]
    if (option) {
      this.setData({
        'form.jobId': option.value,
        selectedJobLabel: option.label
      })
    }
  },

  onQuestionInput(e) {
    const idx = e.currentTarget.dataset.index
    const value = e.detail.value
    const key = 'form.questions[' + idx + ']'
    this.setData({ [key]: value })
  },

  onAddQuestion() {
    const questions = [...this.data.form.questions, '']
    this.setData({ 'form.questions': questions })
  },

  onRemoveQuestion(e) {
    const idx = e.currentTarget.dataset.index
    const questions = this.data.form.questions.filter((_, i) => i !== idx)
    this.setData({ 'form.questions': questions })
  },

  onSubmit() {
    const form = this.data.form

    if (!form.interviewDate) {
      wx.showToast({ title: '请选择面试日期', icon: 'none' })
      return
    }
    if (!form.round) {
      wx.showToast({ title: '请选择面试轮次', icon: 'none' })
      return
    }
    if (!form.format) {
      wx.showToast({ title: '请选择面试形式', icon: 'none' })
      return
    }
    if (!form.result) {
      wx.showToast({ title: '请选择面试结果', icon: 'none' })
      return
    }

    // 过滤空问题
    const cleanedForm = { ...form, questions: form.questions.filter(q => q.trim()) }

    let result
    if (this.data.isEdit) {
      result = interviewService.updateInterview(this.data.editId, cleanedForm)
    } else {
      result = interviewService.createInterview(cleanedForm)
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
              // 如果上一页有 loadInterviews 或 loadData 方法，调用它刷新数据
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
      wx.showToast({ title: result.error || '操作失败', icon: 'none' })
    }
  },

  onCancel() {
    wx.navigateBack()
  }
})
