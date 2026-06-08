// pages/data-management/data-management.js
const storageService = require('../../services/storageService')
const dataExportService = require('../../services/dataExportService')

Page({
  data: {
    storageInfo: {
      used: '0 KB',
      total: '10 MB',
      percent: 0,
      warning: false
    },
    dataInfo: {
      jobCount: 0,
      interviewCount: 0,
      checkInCount: 0,
      noteCount: 0
    }
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    // 存储信息
    const storage = storageService.getStorageInfo()
    const usedKB = Math.round(storage.used / 1024)
    const limitKB = Math.round(storage.limit / 1024)

    this.setData({
      storageInfo: {
        used: usedKB > 1024 ? (usedKB / 1024).toFixed(1) + ' MB' : usedKB + ' KB',
        total: limitKB > 1024 ? (limitKB / 1024).toFixed(1) + ' MB' : limitKB + ' KB',
        percent: Math.min(Math.round((storage.used / storage.limit) * 100), 100),
        warning: (storage.used / storage.limit) > 0.8
      }
    })

    // 数据数量
    const dataStats = dataExportService.getDataStats()
    this.setData({
      dataInfo: {
        jobCount: dataStats.jobs || 0,
        interviewCount: dataStats.interviews || 0,
        checkInCount: dataStats.checkIns || 0,
        noteCount: dataStats.notes || 0
      }
    })
  },

  /**
   * 导出JSON
   */
  async onExportJSON() {
    wx.showLoading({ title: '导出中...', mask: true })
    
    try {
      const result = await dataExportService.exportToJSON()
      wx.hideLoading()
      
      if (result.success) {
        wx.showModal({
          title: '导出成功',
          content: `文件已保存：${result.fileName}\n\n是否分享到微信？`,
          confirmText: '分享',
          cancelText: '关闭',
          success: async (res) => {
            if (res.confirm) {
              const shareResult = await dataExportService.shareFile(result.filePath)
              if (!shareResult.success) {
                wx.showToast({ title: '分享失败', icon: 'none' })
              }
            }
          }
        })
      } else {
        wx.showToast({ title: result.error || '导出失败', icon: 'none' })
      }
    } catch (error) {
      wx.hideLoading()
      wx.showToast({ title: '导出失败', icon: 'none' })
    }
  },

  /**
   * 导出PDF
   */
  async onExportPDF() {
    wx.showModal({
      title: 'PDF导出',
      content: 'PDF导出功能开发中，敬请期待！\n\n目前可使用JSON格式导出数据。',
      showCancel: false,
      confirmText: '知道了'
    })
    
    // TODO: 实现PDF导出
    // const result = await dataExportService.exportToPDF()
  },

  /**
   * 导入数据
   */
  onImport() {
    wx.showModal({
      title: '导入数据',
      content: '导入将与现有数据智能合并。\n\n建议先导出当前数据备份。',
      confirmText: '选择文件',
      confirmColor: '#1890ff',
      success: (res) => {
        if (res.confirm) {
          this.chooseAndImportFile()
        }
      }
    })
  },

  /**
   * 选择并导入文件
   */
  async chooseAndImportFile() {
    try {
      // 选择文件
      const chooseRes = await wx.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['json']
      })
      
      if (!chooseRes.tempFiles || chooseRes.tempFiles.length === 0) {
        return
      }
      
      const file = chooseRes.tempFiles[0]
      
      // 读取文件
      wx.showLoading({ title: '读取中...', mask: true })
      
      const fs = wx.getFileSystemManager()
      const content = fs.readFileSync(file.path, 'utf8')
      const importData = JSON.parse(content)
      
      // 验证数据
      const validation = dataExportService.validateImportData(importData)
      if (!validation.valid) {
        wx.hideLoading()
        wx.showModal({
          title: '数据格式错误',
          content: validation.errors.join('\n'),
          showCancel: false
        })
        return
      }
      
      // 智能合并分析
      const mergeResult = dataExportService.smartMerge(importData, 'keepNew')
      wx.hideLoading()
      
      // 显示预览
      this.showImportPreview(mergeResult, importData)
      
    } catch (error) {
      wx.hideLoading()
      console.error('Import error:', error)
      wx.showModal({
        title: '导入失败',
        content: error.message || 'JSON格式错误或文件损坏',
        showCancel: false
      })
    }
  },

  /**
   * 显示导入预览
   */
  showImportPreview(mergeResult, importData) {
    const totalAdded = mergeResult.jobs.added.length + 
                      mergeResult.interviews.added.length + 
                      mergeResult.checkIns.added.length + 
                      mergeResult.notes.added.length
    
    const totalConflicts = mergeResult.jobs.conflicts.length + 
                          mergeResult.interviews.conflicts.length + 
                          mergeResult.checkIns.conflicts.length + 
                          mergeResult.notes.conflicts.length
    
    const content = `新增：${totalAdded} 条\n冲突：${totalConflicts} 条（将保留新数据）\n\n` +
                   `岗位：新增 ${mergeResult.jobs.added.length}，冲突 ${mergeResult.jobs.conflicts.length}\n` +
                   `面试：新增 ${mergeResult.interviews.added.length}，冲突 ${mergeResult.interviews.conflicts.length}\n` +
                   `打卡：新增 ${mergeResult.checkIns.added.length}，冲突 ${mergeResult.checkIns.conflicts.length}\n` +
                   `笔记：新增 ${mergeResult.notes.added.length}，冲突 ${mergeResult.notes.conflicts.length}`
    
    wx.showModal({
      title: '导入预览',
      content,
      confirmText: '确认导入',
      confirmColor: '#1890ff',
      success: (res) => {
        if (res.confirm) {
          this.executeImport(mergeResult)
        }
      }
    })
  },

  /**
   * 执行导入
   */
  executeImport(mergeResult) {
    wx.showLoading({ title: '导入中...', mask: true })
    
    const result = dataExportService.applySmartMerge(mergeResult)
    wx.hideLoading()
    
    if (result.success) {
      wx.showToast({ title: '导入成功', icon: 'success' })
      this.loadData()
    } else {
      wx.showToast({ title: result.error || '导入失败', icon: 'none' })
    }
  },

  /**
   * 清空所有数据
   */
  onClearAll() {
    wx.showModal({
      title: '⚠️ 确认清空',
      content: '所有数据将被永久删除且不可恢复。请先导出数据做好备份。',
      confirmText: '确认清空',
      confirmColor: '#f5222d',
      success: (res) => {
        if (res.confirm) {
          // 二次确认
          wx.showModal({
            title: '再次确认',
            content: '此操作不可撤销！确定要清空所有数据吗？',
            confirmText: '我确定',
            confirmColor: '#f5222d',
            success: (res2) => {
              if (res2.confirm) {
                const result = dataExportService.clearAllData()
                if (result.success) {
                  wx.showToast({ title: '已清空', icon: 'success' })
                  this.loadData()
                } else {
                  wx.showToast({ title: result.error, icon: 'none' })
                }
              }
            }
          })
        }
      }
    })
  }
})
