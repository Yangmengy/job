// pages/note-edit/note-edit.js
const noteService = require('../../services/noteService')

const app = getApp()

Page({
  data: {
    isEdit: false,
    editId: '',

    form: {
      title: '',
      category: '',
      content: ''
    },

    categories: app.globalData.NOTE_CATEGORIES
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, editId: options.id })
      this.loadNote(options.id)
      wx.setNavigationBarTitle({ title: '编辑笔记' })
    } else {
      wx.setNavigationBarTitle({ title: '写笔记' })
    }
  },

  loadNote(id) {
    const result = noteService.getNoteById(id)
    if (result && result.success) {
      const note = result.data
      this.setData({
        form: {
          title: note.title || '',
          category: note.category || '',
          content: note.content || ''
        }
      })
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

  onSubmit() {
    const form = this.data.form

    if (!form.title.trim()) {
      wx.showToast({ title: '请输入标题', icon: 'none' })
      return
    }
    if (!form.category) {
      wx.showToast({ title: '请选择分类', icon: 'none' })
      return
    }
    if (!form.content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' })
      return
    }

    let result
    if (this.data.isEdit) {
      result = noteService.updateNote(this.data.editId, form)
    } else {
      result = noteService.createNote(form)
    }

    if (result.success) {
      wx.showToast({
        title: this.data.isEdit ? '修改成功' : '保存成功',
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
              // 如果上一页有 loadNotes 或 loadData 方法，调用它刷新数据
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
      wx.showToast({ title: result.error || '操作失败', icon: 'none' })
    }
  },

  onCancel() {
    wx.navigateBack()
  }
})
