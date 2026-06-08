// pages/settings/settings.js
const settingsService = require('../../services/settingsService')

Page({
  data: {
    userInfo: {
      name: '',
      school: '',
      major: '',
      skills: ''
    },
    settings: {
      checkInReminder: { enabled: false, time: '09:00' },
      interviewReminder: { enabled: true },
      theme: '简洁',
      version: '1.0.0'
    }
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const settings = settingsService.getSettings()
    const userInfo = settingsService.getUserInfo()

    this.setData({
      userInfo: {
        name: userInfo.name || '',
        school: userInfo.school || '',
        major: userInfo.major || '',
        skills: userInfo.skills || ''
      },
      settings: {
        checkInReminder: settings.checkInReminder || { enabled: false, time: '09:00' },
        interviewReminder: settings.interviewReminder || { enabled: true },
        theme: settings.theme || '简洁',
        version: settings.version || '1.0.0'
      }
    })
  },

  onUserInfoInput(e) {
    const { field } = e.currentTarget.dataset
    this.setData({ ['userInfo.' + field]: e.detail.value })
  },

  onToggleReminder(e) {
    const type = e.currentTarget.dataset.type
    const checked = e.detail.value

    if (type === 'checkInReminder') {
      this.setData({ 'settings.checkInReminder.enabled': checked })
    } else if (type === 'interviewReminder') {
      this.setData({ 'settings.interviewReminder.enabled': checked })
    }
  },

  onTimeChange(e) {
    this.setData({ 'settings.checkInReminder.time': e.detail.value })
  },

  onThemeChange() {
    const themes = ['简洁', '商务']
    const currentIdx = themes.indexOf(this.data.settings.theme)
    const nextIdx = (currentIdx + 1) % themes.length
    this.setData({ 'settings.theme': themes[nextIdx] })
    wx.showToast({ title: '已切换至: ' + themes[nextIdx], icon: 'none' })
  },

  onSave() {
    // 保存用户信息
    const userInfoResult = settingsService.updateUserInfo(this.data.userInfo)
    if (!userInfoResult.success) {
      wx.showToast({ title: userInfoResult.error || '保存失败', icon: 'none' })
      return
    }

    // 保存设置
    const settingsResult = settingsService.updateSettings(this.data.settings)
    if (settingsResult.success) {
      wx.showToast({ title: '设置已保存', icon: 'success' })
    } else {
      wx.showToast({ title: settingsResult.error || '保存失败', icon: 'none' })
    }
  }
})
