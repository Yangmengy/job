// pages/note-detail/note-detail.js
const noteService = require('../../services/noteService')

Page({
  data: {
    note: null
  },

  onLoad(options) {
    if (options.id) {
      this.noteId = options.id
      this.loadData()
    }
  },

  onShow() {
    if (this.noteId) {
      this.loadData()
    }
  },

  loadData() {
    const result = noteService.getNoteById(this.noteId)
    if (result && result.success) {
      const note = result.data
      const categoryClassMap = {
        '个人信息': 'cat-info',
        '面试题': 'cat-question',
        '面试经验': 'cat-experience',
        '求职技巧': 'cat-skill',
        '自我介绍': 'cat-intro'
      }

      const date = new Date(note.createTime)
      const timeDisplay = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`

      this.setData({
        note: {
          ...note,
          categoryClass: categoryClassMap[note.category] || '',
          timeDisplay
        }
      })
    } else {
      wx.showToast({ title: '笔记不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  onEdit() {
    wx.navigateTo({ url: '/pages/note-edit/note-edit?id=' + this.noteId })
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复。',
      confirmColor: '#f5222d',
      success: (res) => {
        if (res.confirm) {
          const result = noteService.deleteNote(this.noteId)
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
                      if (typeof prevPage.loadNotes === 'function') {
                        prevPage.loadNotes()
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
