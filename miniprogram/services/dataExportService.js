// services/dataExportService.js - 数据导入导出服务

const storageService = require('./storageService')
const jobService = require('./jobService')
const interviewService = require('./interviewService')
const checkInService = require('./checkInService')
const noteService = require('./noteService')
const validationService = require('./validationService')
const { formatDate } = require('../utils/dateUtils')

const app = getApp()

/**
 * 数据导入导出服务
 */
class DataExportService {
  /**
   * 导出数据（支持选项配置）
   * @param {Object} options - 导出选项
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  exportData(options = {}) {
    try {
      // 默认选项
      const defaultOptions = {
        scope: {
          jobs: true,
          interviews: true,
          checkIns: true,
          notes: true
        },
        dateRange: {
          enabled: false,
          start: '',
          end: ''
        }
      }
      
      const opts = { ...defaultOptions, ...options }
      
      // 获取数据
      let jobs = opts.scope.jobs ? jobService.getAllJobs() : []
      let interviews = opts.scope.interviews ? interviewService.getAllInterviews() : []
      let checkIns = opts.scope.checkIns ? checkInService.getAllCheckIns() : []
      let notes = opts.scope.notes ? noteService.getAllNotes() : []
      
      // 按时间范围筛选
      if (opts.dateRange.enabled && opts.dateRange.start && opts.dateRange.end) {
        jobs = jobs.filter(j => 
          j.applyDate >= opts.dateRange.start && j.applyDate <= opts.dateRange.end
        )
        interviews = interviews.filter(i => 
          i.interviewDate >= opts.dateRange.start && i.interviewDate <= opts.dateRange.end
        )
        checkIns = checkIns.filter(c => 
          c.date >= opts.dateRange.start && c.date <= opts.dateRange.end
        )
      }
      
      const data = {
        version: '1.0.0',
        exportTime: Date.now(),
        deviceInfo: {
          platform: 'WeChat MiniProgram',
          appVersion: '1.0.0'
        },
        metadata: {
          totalJobs: jobs.length,
          totalInterviews: interviews.length,
          totalCheckIns: checkIns.length,
          totalNotes: notes.length
        },
        data: {
          jobs,
          interviews,
          checkIns,
          notes
        }
      }

      return {
        success: true,
        data
      }
    } catch (error) {
      console.error('Export data error:', error)
      return {
        success: false,
        error: '导出数据失败'
      }
    }
  }

  /**
   * 导出JSON文件
   * @param {Object} options - 导出选项
   * @returns {Promise<Object>} {success: boolean, filePath?: string, fileName?: string, error?: string}
   */
  async exportToJSON(options = {}) {
    const exportResult = this.exportData(options)
    if (!exportResult.success) {
      return exportResult
    }

    try {
      const jsonStr = JSON.stringify(exportResult.data, null, 2)
      const now = new Date()
      const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
      const fileName = `求职数据_${timestamp}.json`

      const fs = wx.getFileSystemManager()
      const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`

      return new Promise((resolve) => {
        fs.writeFile({
          filePath,
          data: jsonStr,
          encoding: 'utf8',
          success: () => {
            resolve({
              success: true,
              filePath,
              fileName,
              size: jsonStr.length
            })
          },
          fail: (error) => {
            console.error('Write file error:', error)
            resolve({
              success: false,
              error: '保存文件失败'
            })
          }
        })
      })
    } catch (error) {
      console.error('Export to JSON error:', error)
      return {
        success: false,
        error: '导出JSON失败'
      }
    }
  }

  /**
   * 导出PDF文件（使用pdfmake）
   * @param {Object} options - PDF导出选项
   * @returns {Promise<Object>}
   */
  async exportToPDF(options = {}) {
    try {
      // 生成PDF内容
      const pdfContent = this.generatePDFContent(options)
      
      // TODO: 使用pdfmake生成PDF
      // 需要在页面中引入pdfmake库
      
      return {
        success: false,
        error: 'PDF导出功能开发中，请使用JSON格式'
      }
    } catch (error) {
      console.error('Export to PDF error:', error)
      return {
        success: false,
        error: 'PDF导出失败'
      }
    }
  }

  /**
   * 生成PDF内容数据
   * @param {Object} options - PDF选项
   * @returns {Object} PDF数据对象
   */
  generatePDFContent(options = {}) {
    // 默认选项
    const defaultOptions = {
      theme: 'professional',
      include: {
        coverPage: true,
        personalInfo: false,
        summary: true,
        jobs: { enabled: true, showInterviews: true },
        interviews: { 
          enabled: true, 
          showQuestions: true,
          showEvaluation: true,
          showImprovement: true
        },
        questionStatistics: true,
        checkIns: { enabled: true, showStatistics: true, showRecent: 10 },
        notes: { enabled: true, categories: ['面试题', '面试经验'], maxPerCategory: 5 },
        analysis: true
      },
      filters: {
        dateRange: { enabled: false },
        jobStatus: [],
        priority: []
      },
      privacy: {
        showContactInfo: false
      }
    }
    
    const opts = { ...defaultOptions, ...options }
    
    // 获取所有数据
    let jobs = jobService.getAllJobs()
    let interviews = interviewService.getAllInterviews()
    const checkIns = checkInService.getAllCheckIns()
    const notes = noteService.getAllNotes()
    const checkInStats = checkInService.getCheckInStatistics()
    
    // 应用筛选
    if (opts.filters.jobStatus && opts.filters.jobStatus.length > 0) {
      jobs = jobs.filter(j => opts.filters.jobStatus.includes(j.status))
    }
    
    if (opts.filters.priority && opts.filters.priority.length > 0) {
      jobs = jobs.filter(j => opts.filters.priority.includes(j.priority))
    }
    
    // 面试问题分析
    const questionAnalysis = this.analyzeInterviewQuestions(interviews)
    
    // 数据分析
    const dataAnalysis = this.analyzeJobData(jobs, interviews)
    
    return {
      exportTime: Date.now(),
      theme: opts.theme,
      options: opts,
      data: {
        jobs,
        interviews,
        checkIns: checkIns.slice(0, opts.include.checkIns.showRecent),
        notes: this.filterNotes(notes, opts.include.notes),
        checkInStats,
        questionAnalysis,
        dataAnalysis
      }
    }
  }

  /**
   * 分享导出的文件
   * @param {string} filePath - 文件路径
   * @returns {Promise<Object>}
   */
  async shareFile(filePath) {
    return new Promise((resolve) => {
      wx.shareFileMessage({
        filePath,
        success: () => {
          resolve({ success: true })
        },
        fail: (error) => {
          console.error('Share file error:', error)
          resolve({
            success: false,
            error: '分享失败'
          })
        }
      })
    })
  }

  /**
   * 智能合并数据
   * @param {Object} importData - 导入的数据
   * @param {string} strategy - 合并策略 'keepNew' | 'keepOld'
   * @returns {Object} 合并分析结果
   */
  smartMerge(importData, strategy = 'keepNew') {
    const result = {
      jobs: { added: [], updated: [], conflicts: [], skipped: [] },
      interviews: { added: [], updated: [], conflicts: [], skipped: [] },
      checkIns: { added: [], updated: [], conflicts: [], skipped: [] },
      notes: { added: [], updated: [], conflicts: [], skipped: [] }
    }
    
    // 获取现有数据
    const existing = {
      jobs: jobService.getAllJobs(),
      interviews: interviewService.getAllInterviews(),
      checkIns: checkInService.getAllCheckIns(),
      notes: noteService.getAllNotes()
    }
    
    // 合并各类数据
    Object.keys(result).forEach(dataType => {
      const mergeResult = this._mergeDataArray(
        existing[dataType],
        importData.data[dataType] || [],
        strategy
      )
      result[dataType] = mergeResult
    })
    
    return result
  }

  /**
   * 合并单个数据数组
   * @private
   */
  _mergeDataArray(existingData, importData, strategy) {
    const result = {
      added: [],
      updated: [],
      conflicts: [],
      skipped: []
    }
    
    const existingMap = new Map(
      existingData.map(item => [item.id, item])
    )
    
    importData.forEach(item => {
      if (!existingMap.has(item.id)) {
        // 新数据
        result.added.push(item)
      } else {
        const existing = existingMap.get(item.id)
        
        // 比较数据是否相同
        if (JSON.stringify(existing) === JSON.stringify(item)) {
          result.skipped.push(item.id)
        } else {
          // 数据冲突
          result.conflicts.push({
            id: item.id,
            existing,
            import: item
          })
          
          // 根据策略决定使用哪个版本
          if (strategy === 'keepNew') {
            result.updated.push(item)
          }
          // keepOld策略不需要操作
        }
      }
    })
    
    return result
  }

  /**
   * 执行智能合并导入
   * @param {Object} mergeResult - smartMerge的结果
   * @returns {Object} {success: boolean, stats: Object}
   */
  applySmartMerge(mergeResult) {
    try {
      const STORAGE_KEYS = app.globalData.STORAGE_KEYS
      
      // 获取现有数据
      const existing = {
        jobs: jobService.getAllJobs(),
        interviews: interviewService.getAllInterviews(),
        checkIns: checkInService.getAllCheckIns(),
        notes: noteService.getAllNotes()
      }
      
      // 构建新数据（现有 + 新增 + 更新）
      const newData = {
        jobs: this._buildMergedData(existing.jobs, mergeResult.jobs),
        interviews: this._buildMergedData(existing.interviews, mergeResult.interviews),
        checkIns: this._buildMergedData(existing.checkIns, mergeResult.checkIns),
        notes: this._buildMergedData(existing.notes, mergeResult.notes)
      }
      
      // 保存
      storageService.save(STORAGE_KEYS.JOBS, newData.jobs)
      storageService.save(STORAGE_KEYS.INTERVIEWS, newData.interviews)
      storageService.save(STORAGE_KEYS.CHECK_INS, newData.checkIns)
      storageService.save(STORAGE_KEYS.NOTES, newData.notes)
      
      return {
        success: true,
        stats: {
          jobs: { added: mergeResult.jobs.added.length, updated: mergeResult.jobs.updated.length },
          interviews: { added: mergeResult.interviews.added.length, updated: mergeResult.interviews.updated.length },
          checkIns: { added: mergeResult.checkIns.added.length, updated: mergeResult.checkIns.updated.length },
          notes: { added: mergeResult.notes.added.length, updated: mergeResult.notes.updated.length }
        }
      }
    } catch (error) {
      console.error('Apply smart merge error:', error)
      return {
        success: false,
        error: '合并失败'
      }
    }
  }

  /**
   * 构建合并后的数据
   * @private
   */
  _buildMergedData(existingData, mergeResult) {
    const existingMap = new Map(existingData.map(item => [item.id, item]))
    
    // 添加新数据
    mergeResult.added.forEach(item => {
      existingMap.set(item.id, item)
    })
    
    // 更新数据
    mergeResult.updated.forEach(item => {
      existingMap.set(item.id, item)
    })
    
    return Array.from(existingMap.values())
  }

  /**
   * 分析面试问题
   * @param {Array} interviews - 面试记录
   * @returns {Object} 分析结果
   */
  analyzeInterviewQuestions(interviews) {
    const questionFrequency = new Map()
    const questionsByCategory = {
      technical: [],
      behavioral: [],
      algorithm: []
    }
    
    let totalQuestions = 0
    
    interviews.forEach(interview => {
      if (!interview.questions || !Array.isArray(interview.questions)) {
        return
      }
      
      interview.questions.forEach(question => {
        if (!question || !question.trim()) return
        
        totalQuestions++
        const q = question.trim()
        
        // 统计频率
        questionFrequency.set(q, (questionFrequency.get(q) || 0) + 1)
        
        // 分类
        if (this._isAlgorithmQuestion(q)) {
          questionsByCategory.algorithm.push(q)
        } else if (this._isBehavioralQuestion(q)) {
          questionsByCategory.behavioral.push(q)
        } else {
          questionsByCategory.technical.push(q)
        }
      })
    })
    
    // 排序获取Top问题
    const topQuestions = Array.from(questionFrequency.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([question, count]) => ({ question, count }))
    
    return {
      totalQuestions,
      uniqueQuestions: questionFrequency.size,
      topQuestions,
      questionsByCategory: {
        technical: [...new Set(questionsByCategory.technical)],
        behavioral: [...new Set(questionsByCategory.behavioral)],
        algorithm: [...new Set(questionsByCategory.algorithm)]
      }
    }
  }

  /**
   * 判断是否为算法题
   * @private
   */
  _isAlgorithmQuestion(question) {
    const keywords = ['算法', '手写', '实现', '编程', '代码', '实现一个', '写一个', 'Promise', 'LRU']
    return keywords.some(kw => question.includes(kw))
  }

  /**
   * 判断是否为行为题
   * @private
   */
  _isBehavioralQuestion(question) {
    const keywords = ['为什么', '如何', '怎么', '项目', '团队', '经验', '规划', '遇到', '协作', '冲突']
    return keywords.some(kw => question.includes(kw))
  }

  /**
   * 分析求职数据
   * @param {Array} jobs - 岗位数据
   * @param {Array} interviews - 面试数据
   * @returns {Object} 分析结果
   */
  analyzeJobData(jobs, interviews) {
    // 状态统计
    const statusCounts = {}
    jobs.forEach(job => {
      statusCounts[job.status] = (statusCounts[job.status] || 0) + 1
    })
    
    // 渠道统计
    const channelStats = {}
    jobs.forEach(job => {
      const channel = job.channel || '其他'
      if (!channelStats[channel]) {
        channelStats[channel] = { total: 0, interviewed: 0 }
      }
      channelStats[channel].total++
      
      // 是否获得面试
      const hasInterview = interviews.some(i => i.jobId === job.id)
      if (hasInterview) {
        channelStats[channel].interviewed++
      }
    })
    
    // 计算渠道面试率
    Object.keys(channelStats).forEach(channel => {
      const stats = channelStats[channel]
      stats.interviewRate = stats.total > 0 ? 
        Math.round((stats.interviewed / stats.total) * 100) : 0
    })
    
    // 面试通过率
    const interviewResults = {}
    interviews.forEach(i => {
      interviewResults[i.result] = (interviewResults[i.result] || 0) + 1
    })
    
    const passedCount = interviewResults['通过'] || 0
    const totalInterviews = interviews.length
    const passRate = totalInterviews > 0 ? 
      Math.round((passedCount / totalInterviews) * 100) : 0
    
    return {
      totalJobs: jobs.length,
      totalInterviews: interviews.length,
      statusCounts,
      channelStats,
      interviewResults,
      passRate,
      offerCount: statusCounts['已通过'] || 0
    }
  }

  /**
   * 筛选笔记
   * @private
   */
  filterNotes(notes, options) {
    if (!options.enabled || !options.categories || options.categories.length === 0) {
      return []
    }
    
    const filtered = notes.filter(note => 
      options.categories.includes(note.category)
    )
    
    // 按分类限制数量
    if (options.maxPerCategory) {
      const result = []
      const categoryMap = {}
      
      filtered.forEach(note => {
        if (!categoryMap[note.category]) {
          categoryMap[note.category] = 0
        }
        if (categoryMap[note.category] < options.maxPerCategory) {
          result.push(note)
          categoryMap[note.category]++
        }
      })
      
      return result
    }
    
    return filtered
  }

  /**
   * 验证导入数据格式
   * @param {Object} data - 导入的数据
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validateImportData(data) {
    const errors = []

    // 检查必要的字段
    if (!data || typeof data !== 'object') {
      errors.push('数据格式错误')
      return { valid: false, errors }
    }

    if (!Array.isArray(data.jobs)) {
      errors.push('缺少 jobs 字段或格式错误')
    }

    if (!Array.isArray(data.interviews)) {
      errors.push('缺少 interviews 字段或格式错误')
    }

    if (!Array.isArray(data.checkIns)) {
      errors.push('缺少 checkIns 字段或格式错误')
    }

    if (!Array.isArray(data.notes)) {
      errors.push('缺少 notes 字段或格式错误')
    }

    if (errors.length > 0) {
      return { valid: false, errors }
    }

    // 验证每条记录的数据格式
    let recordErrors = []

    // 验证岗位数据
    data.jobs.forEach((job, index) => {
      const validation = validationService.validateJob(job)
      if (!validation.valid) {
        recordErrors.push(`岗位数据[${index}]: ${validation.errors[0].message}`)
      }
    })

    // 验证面试数据
    data.interviews.forEach((interview, index) => {
      const validation = validationService.validateInterview(interview)
      if (!validation.valid) {
        recordErrors.push(`面试数据[${index}]: ${validation.errors[0].message}`)
      }
    })

    // 验证打卡数据
    data.checkIns.forEach((checkIn, index) => {
      const validation = validationService.validateCheckIn(checkIn)
      if (!validation.valid) {
        recordErrors.push(`打卡数据[${index}]: ${validation.errors[0].message}`)
      }
    })

    // 验证笔记数据
    data.notes.forEach((note, index) => {
      const validation = validationService.validateNote(note)
      if (!validation.valid) {
        recordErrors.push(`笔记数据[${index}]: ${validation.errors[0].message}`)
      }
    })

    if (recordErrors.length > 0) {
      // 只显示前5个错误
      errors.push(...recordErrors.slice(0, 5))
      if (recordErrors.length > 5) {
        errors.push(`...还有${recordErrors.length - 5}个错误`)
      }
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * 导入数据
   * @param {Object} data - 导入的数据
   * @param {string} mode - 导入模式 'merge' | 'replace'
   * @returns {Object} {success: boolean, error?: string}
   */
  importData(data, mode = 'replace') {
    // 验证数据格式
    const validation = this.validateImportData(data)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors.join('\n')
      }
    }

    try {
      const STORAGE_KEYS = app.globalData.STORAGE_KEYS

      if (mode === 'replace') {
        // 替换模式：直接覆盖现有数据
        storageService.save(STORAGE_KEYS.JOBS, data.jobs)
        storageService.save(STORAGE_KEYS.INTERVIEWS, data.interviews)
        storageService.save(STORAGE_KEYS.CHECK_INS, data.checkIns)
        storageService.save(STORAGE_KEYS.NOTES, data.notes)
      } else {
        // 合并模式：将导入的数据添加到现有数据
        const existingJobs = jobService.getAllJobs()
        const existingInterviews = interviewService.getAllInterviews()
        const existingCheckIns = checkInService.getAllCheckIns()
        const existingNotes = noteService.getAllNotes()

        storageService.save(STORAGE_KEYS.JOBS, [...existingJobs, ...data.jobs])
        storageService.save(STORAGE_KEYS.INTERVIEWS, [...existingInterviews, ...data.interviews])
        storageService.save(STORAGE_KEYS.CHECK_INS, [...existingCheckIns, ...data.checkIns])
        storageService.save(STORAGE_KEYS.NOTES, [...existingNotes, ...data.notes])
      }

      return {
        success: true,
        stats: {
          jobs: data.jobs.length,
          interviews: data.interviews.length,
          checkIns: data.checkIns.length,
          notes: data.notes.length
        }
      }
    } catch (error) {
      console.error('Import data error:', error)
      return {
        success: false,
        error: '导入数据失败，请重试'
      }
    }
  }

  /**
   * 从文件导入数据
   * @param {string} filePath - 文件路径
   * @param {string} mode - 导入模式
   * @returns {Promise<Object>}
   */
  async importFromFile(filePath, mode = 'replace') {
    try {
      const fs = wx.getFileSystemManager()

      return new Promise((resolve) => {
        fs.readFile({
          filePath,
          encoding: 'utf8',
          success: (res) => {
            try {
              const data = JSON.parse(res.data)
              const result = this.importData(data, mode)
              resolve(result)
            } catch (error) {
              console.error('Parse JSON error:', error)
              resolve({
                success: false,
                error: 'JSON 格式错误'
              })
            }
          },
          fail: (error) => {
            console.error('Read file error:', error)
            resolve({
              success: false,
              error: '读取文件失败'
            })
          }
        })
      })
    } catch (error) {
      console.error('Import from file error:', error)
      return {
        success: false,
        error: '导入文件失败'
      }
    }
  }

  /**
   * 清空所有数据
   * @returns {Object} {success: boolean}
   */
  clearAllData() {
    try {
      const STORAGE_KEYS = app.globalData.STORAGE_KEYS
      
      storageService.save(STORAGE_KEYS.JOBS, [])
      storageService.save(STORAGE_KEYS.INTERVIEWS, [])
      storageService.save(STORAGE_KEYS.CHECK_INS, [])
      storageService.save(STORAGE_KEYS.NOTES, [])

      return { success: true }
    } catch (error) {
      console.error('Clear all data error:', error)
      return {
        success: false,
        error: '清空数据失败'
      }
    }
  }

  /**
   * 获取数据统计信息
   * @returns {Object}
   */
  getDataStats() {
    return {
      jobs: jobService.getAllJobs().length,
      interviews: interviewService.getAllInterviews().length,
      checkIns: checkInService.getAllCheckIns().length,
      notes: noteService.getAllNotes().length,
      storageUsage: storageService.getUsagePercentage()
    }
  }
}

// 创建单例实例
const dataExportService = new DataExportService()

module.exports = dataExportService
