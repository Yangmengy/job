// services/noteService.js - 笔记资料管理服务

const storageService = require('./storageService')
const validationService = require('./validationService')
const { generateNoteId } = require('../utils/idGenerator')

const app = getApp()

/**
 * 笔记资料管理服务
 */
class NoteService {
  /**
   * 获取 storage key
   */
  getStorageKey() {
    return app.globalData.STORAGE_KEYS.NOTES
  }

  /**
   * 创建笔记
   * @param {Object} noteData - 笔记数据 {category, title, content}
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  createNote(noteData) {
    // 数据验证
    const validation = validationService.validateNote(noteData)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors[0].message,
        errors: validation.errors
      }
    }

    // 生成完整的笔记记录
    const now = Date.now()
    const note = {
      id: generateNoteId(),
      category: noteData.category || app.globalData.NOTE_CATEGORIES[0],
      title: noteData.title.trim(),
      content: noteData.content.trim(),
      createTime: now,
      updateTime: now
    }

    // 保存到 storage
    const notes = this.getAllNotes()
    notes.push(note)
    
    const saveResult = storageService.save(this.getStorageKey(), notes)
    if (!saveResult.success) {
      return {
        success: false,
        error: '保存失败，请重试'
      }
    }

    return {
      success: true,
      data: note
    }
  }

  /**
   * 更新笔记
   * @param {string} noteId - 笔记ID
   * @param {Object} updates - 更新的字段
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  updateNote(noteId, updates) {
    const notes = this.getAllNotes()
    const index = notes.findIndex(n => n.id === noteId)
    
    if (index === -1) {
      return {
        success: false,
        error: '笔记不存在'
      }
    }

    // 合并更新
    const updatedNote = {
      ...notes[index],
      ...updates,
      updateTime: Date.now()
    }

    // 验证更新后的数据
    const validation = validationService.validateNote(updatedNote)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors[0].message,
        errors: validation.errors
      }
    }

    notes[index] = updatedNote
    
    const saveResult = storageService.save(this.getStorageKey(), notes)
    if (!saveResult.success) {
      return {
        success: false,
        error: '更新失败，请重试'
      }
    }

    return {
      success: true,
      data: updatedNote
    }
  }

  /**
   * 删除笔记
   * @param {string} noteId - 笔记ID
   * @returns {Object} {success: boolean, error?: string}
   */
  deleteNote(noteId) {
    const notes = this.getAllNotes()
    const index = notes.findIndex(n => n.id === noteId)
    
    if (index === -1) {
      return {
        success: false,
        error: '笔记不存在'
      }
    }

    notes.splice(index, 1)
    
    const saveResult = storageService.save(this.getStorageKey(), notes)
    if (!saveResult.success) {
      return {
        success: false,
        error: '删除失败，请重试'
      }
    }

    return { success: true }
  }

  /**
   * 获取所有笔记
   * @param {Object} filters - 筛选条件 {category: string}
   * @returns {Array} 笔记列表
   */
  getAllNotes(filters = {}) {
    let notes = storageService.get(this.getStorageKey(), [])

    // 按分类筛选
    if (filters.category) {
      notes = notes.filter(note => note.category === filters.category)
    }

    // 按创建时间倒序排列
    notes = notes.sort((a, b) => b.createTime - a.createTime)

    return notes
  }

  /**
   * 根据ID获取笔记详情
   * @param {string} noteId - 笔记ID
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  getNoteById(noteId) {
    const notes = this.getAllNotes()
    const note = notes.find(n => n.id === noteId)
    
    if (!note) {
      return {
        success: false,
        error: '笔记不存在'
      }
    }
    
    return {
      success: true,
      data: note
    }
  }

  /**
   * 搜索笔记
   * @param {string} keyword - 搜索关键词
   * @returns {Array} 匹配的笔记列表
   */
  searchNotes(keyword) {
    if (!keyword || keyword.trim() === '') {
      return this.getAllNotes()
    }

    const notes = this.getAllNotes()
    const lowerKeyword = keyword.toLowerCase().trim()
    
    return notes.filter(note => 
      note.title.toLowerCase().includes(lowerKeyword) ||
      note.content.toLowerCase().includes(lowerKeyword)
    )
  }

  /**
   * 按分类统计笔记数量
   * @returns {Object} {category: count}
   */
  getCategoryCounts() {
    const notes = this.getAllNotes()
    const counts = {}
    
    app.globalData.NOTE_CATEGORIES.forEach(category => {
      counts[category] = 0
    })
    
    notes.forEach(note => {
      if (counts[note.category] !== undefined) {
        counts[note.category]++
      }
    })
    
    return counts
  }

  /**
   * 获取最近更新的笔记
   * @param {number} limit - 数量限制
   * @returns {Array}
   */
  getRecentNotes(limit = 10) {
    const notes = this.getAllNotes()
    return notes
      .sort((a, b) => b.updateTime - a.updateTime)
      .slice(0, limit)
  }

  /**
   * 获取笔记统计数据
   * @returns {Object}
   */
  getNoteStatistics() {
    const notes = this.getAllNotes()
    
    return {
      total: notes.length,
      byCategory: this.getCategoryCounts(),
      avgLength: notes.length > 0 
        ? Math.round(notes.reduce((sum, n) => sum + n.content.length, 0) / notes.length)
        : 0
    }
  }
}

// 创建单例实例
const noteService = new NoteService()

module.exports = noteService
