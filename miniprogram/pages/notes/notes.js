// pages/notes/notes.js
const noteService = require('../../services/noteService')

const app = getApp()

Page({
  data: {
    notes: [],
    filteredNotes: [],
    categories: ['全部', ...app.globalData.NOTE_CATEGORIES],
    activeCategory: '全部',

    categoryClassMap: {
      '个人信息': 'cat-info',
      '面试题': 'cat-question',
      '面试经验': 'cat-experience',
      '求职技巧': 'cat-skill',
      '自我介绍': 'cat-intro'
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
    const allNotes = noteService.getAllNotes()

    const enriched = allNotes.map(note => ({
      ...note,
      timeDisplay: this.formatTime(note.createTime),
      preview: this.getPreview(note.content),
      categoryClass: this.data.categoryClassMap[note.category] || ''
    }))

    // 按创建时间降序
    enriched.sort((a, b) => (b.createTime || 0) - (a.createTime || 0))

    this.setData({ notes: enriched })
    this.applyFilter()
  },

  formatTime(timestamp) {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now - date

    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
    if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前'
    if (diff < 604800000) return Math.floor(diff / 86400000) + '天前'

    const month = date.getMonth() + 1
    const day = date.getDate()
    return month + '月' + day + '日'
  },

  getPreview(content) {
    if (!content) return ''
    return content.substring(0, 80) + (content.length > 80 ? '...' : '')
  },

  applyFilter() {
    let filtered = [...this.data.notes]

    if (this.data.activeCategory !== '全部') {
      filtered = filtered.filter(n => n.category === this.data.activeCategory)
    }

    this.setData({ filteredNotes: filtered })
  },

  onFilterCategory(e) {
    const category = e.currentTarget.dataset.category
    this.setData({ activeCategory: category }, () => this.applyFilter())
  },

  onNoteDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/note-detail/note-detail?id=' + id })
  },

  onAdd() {
    wx.navigateTo({ url: '/pages/note-edit/note-edit' })
  }
})
