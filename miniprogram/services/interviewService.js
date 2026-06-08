// services/interviewService.js - 面试记录管理服务

const storageService = require('./storageService')
const validationService = require('./validationService')
const { generateInterviewId } = require('../utils/idGenerator')
const { isWithinHours } = require('../utils/dateUtils')
const { eventBus, EVENTS } = require('../utils/eventBus')
const { errorHandler } = require('../utils/errorHandler')
const { STORAGE_KEYS } = require('../config/constants')

const app = getApp()

/**
 * 面试记录管理服务
 */
class InterviewService {
  constructor() {
    // 监听岗位删除事件，级联删除面试记录
    eventBus.on(EVENTS.JOB_DELETED, ({ jobId }) => {
      this.deleteInterviewsByJobId(jobId)
    })
  }
  /**
   * 获取 storage key
   */
  getStorageKey() {
    return STORAGE_KEYS.INTERVIEWS
  }

  /**
   * 验证岗位是否存在（延迟加载，避免循环依赖）
   */
  _validateJob(jobId) {
    const jobService = require('./jobService')
    return jobService.getJobById(jobId)
  }

  /**
   * 创建面试记录
   * @param {Object} interviewData - 面试数据（必须包含jobId）
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  createInterview(interviewData) {
    try {
      // 验证 jobId 是否存在（延迟加载）
      const job = this._validateJob(interviewData.jobId)
      if (!job) {
        return {
          success: false,
          error: '关联的岗位不存在，请先创建岗位'
        }
      }

      // 数据验证
      const validation = validationService.validateInterview(interviewData)
      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors[0].message,
          errors: validation.errors
        }
      }

      // 生成完整的面试记录
      const interview = {
        id: generateInterviewId(),
        jobId: interviewData.jobId,
        interviewDate: interviewData.interviewDate || '',
        round: interviewData.round || '',
        format: interviewData.format || '',
        interviewer: interviewData.interviewer || '',
        questions: interviewData.questions || [],
        selfEvaluation: interviewData.selfEvaluation || '',
        result: interviewData.result || '待定',
        improvement: interviewData.improvement || '',
        notes: interviewData.notes || '',
        createTime: Date.now()
      }

      // 保存到 storage
      const interviews = this.getAllInterviews()
      interviews.push(interview)
      
      const saveResult = storageService.save(this.getStorageKey(), interviews)
      if (!saveResult.success) {
        return {
          success: false,
          error: '保存失败，请重试'
        }
      }

      // 触发事件
      eventBus.emit(EVENTS.INTERVIEW_CREATED, { interview })

      return {
        success: true,
        data: interview
      }
    } catch (error) {
      errorHandler.handleSilent(error, 'interviewService:createInterview')
      return {
        success: false,
        error: error.message || '创建失败'
      }
    }
  }

  /**
   * 更新面试记录
   * @param {string} interviewId - 面试ID
   * @param {Object} updates - 更新的字段
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  updateInterview(interviewId, updates) {
    try {
      const interviews = this.getAllInterviews()
      const index = interviews.findIndex(i => i.id === interviewId)
      
      if (index === -1) {
        return {
          success: false,
          error: '面试记录不存在'
        }
      }

      // 如果更新了 jobId，需要验证新的 jobId 是否存在
      if (updates.jobId && updates.jobId !== interviews[index].jobId) {
        const job = this._validateJob(updates.jobId)
        if (!job) {
          return {
            success: false,
            error: '关联的岗位不存在'
          }
        }
      }

      // 合并更新
      const updatedInterview = {
        ...interviews[index],
        ...updates
      }

      // 验证更新后的数据
      const validation = validationService.validateInterview(updatedInterview)
      if (!validation.valid) {
        return {
          success: false,
          error: validation.errors[0].message,
          errors: validation.errors
        }
      }

      interviews[index] = updatedInterview
      
      const saveResult = storageService.save(this.getStorageKey(), interviews)
      if (!saveResult.success) {
        return {
          success: false,
          error: '更新失败，请重试'
        }
      }

      // 触发事件
      eventBus.emit(EVENTS.INTERVIEW_UPDATED, { interview: updatedInterview })

      return {
        success: true,
        data: updatedInterview
      }
    } catch (error) {
      errorHandler.handleSilent(error, 'interviewService:updateInterview')
      return {
        success: false,
        error: error.message || '更新失败'
      }
    }
  }

  /**
   * 删除面试记录
   * @param {string} interviewId - 面试ID
   * @returns {Object} {success: boolean, error?: string}
   */
  deleteInterview(interviewId) {
    const interviews = this.getAllInterviews()
    const index = interviews.findIndex(i => i.id === interviewId)
    
    if (index === -1) {
      return {
        success: false,
        error: '面试记录不存在'
      }
    }

    interviews.splice(index, 1)
    
    const saveResult = storageService.save(this.getStorageKey(), interviews)
    if (!saveResult.success) {
      return {
        success: false,
        error: '删除失败，请重试'
      }
    }

    return { success: true }
  }

  /**
   * 获取所有面试记录
   * @param {Object} options - 选项 {sortBy: string}
   * @returns {Array} 面试列表
   */
  getAllInterviews(options = {}) {
    let interviews = storageService.get(this.getStorageKey(), [])

    // 默认按面试时间倒序排列
    if (options.sortBy === 'date' || !options.sortBy) {
      interviews = interviews.sort((a, b) => {
        if (!a.interviewDate) return 1
        if (!b.interviewDate) return -1
        return b.interviewDate.localeCompare(a.interviewDate)
      })
    }

    return interviews
  }

  /**
   * 根据岗位ID获取关联的面试记录
   * @param {string} jobId - 岗位ID
   * @returns {Array} 面试列表
   */
  getInterviewsByJobId(jobId) {
    const interviews = this.getAllInterviews()
    return interviews.filter(i => i.jobId === jobId)
  }

  /**
   * 获取即将到来的面试（24小时内）
   * @returns {Array} 即将到来的面试列表
   */
  getUpcomingInterviews() {
    const interviews = this.getAllInterviews()
    const now = new Date()
    
    return interviews.filter(interview => {
      if (!interview.interviewDate) return false
      
      // 检查是否在24小时内
      return isWithinHours(interview.interviewDate, 24)
    }).sort((a, b) => a.interviewDate.localeCompare(b.interviewDate))
  }

  /**
   * 根据ID获取面试记录
   * @param {string} interviewId - 面试ID
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  getInterviewById(interviewId) {
    const interviews = this.getAllInterviews()
    const interview = interviews.find(i => i.id === interviewId)
    
    if (!interview) {
      return {
        success: false,
        error: '面试记录不存在'
      }
    }
    
    return {
      success: true,
      data: interview
    }
  }

  /**
   * 获取面试记录的详细信息（包含关联的岗位信息）
   * @param {string} interviewId - 面试ID
   * @returns {Object|null} {interview, job}
   */
  getInterviewDetail(interviewId) {
    const interview = this.getInterviewById(interviewId)
    if (!interview) {
      return null
    }

    const job = this._validateJob(interview.jobId)
    
    return {
      interview,
      job: job || null
    }
  }

  /**
   * 批量删除指定岗位的所有面试记录（用于级联删除）
   * @param {string} jobId - 岗位ID
   * @returns {Object} {success: boolean, count: number}
   */
  deleteInterviewsByJobId(jobId) {
    try {
      const interviews = this.getAllInterviews()
      const remaining = interviews.filter(i => i.jobId !== jobId)
      const deletedCount = interviews.length - remaining.length
      
      if (deletedCount === 0) {
        return { success: true, count: 0 }
      }

      const saveResult = storageService.save(this.getStorageKey(), remaining)
      if (!saveResult.success) {
        return {
          success: false,
          error: '删除失败，请重试'
        }
      }

      console.log(`级联删除：已删除岗位 ${jobId} 的 ${deletedCount} 条面试记录`)

      return { 
        success: true, 
        count: deletedCount 
      }
    } catch (error) {
      errorHandler.handleSilent(error, 'interviewService:deleteInterviewsByJobId')
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * 获取面试统计数据
   * @returns {Object}
   */
  getInterviewStatistics() {
    const interviews = this.getAllInterviews()
    
    const stats = {
      total: interviews.length,
      pending: 0,
      passed: 0,
      failed: 0,
      byRound: {},
      byFormat: {
        '线上': 0,
        '线下': 0
      },
      upcoming: this.getUpcomingInterviews().length
    }

    interviews.forEach(interview => {
      // 按结果统计
      if (interview.result === '待定') stats.pending++
      else if (interview.result === '通过') stats.passed++
      else if (interview.result === '未通过') stats.failed++

      // 按轮次统计
      if (interview.round) {
        stats.byRound[interview.round] = (stats.byRound[interview.round] || 0) + 1
      }

      // 按形式统计
      if (interview.format) {
        stats.byFormat[interview.format] = (stats.byFormat[interview.format] || 0) + 1
      }
    })

    return stats
  }

  /**
   * 检查数据完整性（清理孤立的面试记录）
   * @returns {Object} {cleaned: number, invalid: Array}
   */
  checkDataIntegrity() {
    const interviews = this.getAllInterviews()
    const invalid = []
    
    interviews.forEach(interview => {
      const job = this._validateJob(interview.jobId)
      if (!job) {
        invalid.push(interview)
      }
    })

    return {
      cleaned: 0,
      invalid
    }
  }

  /**
   * 清理孤立的面试记录（jobId不存在）
   * @returns {Object} {success: boolean, count: number}
   */
  cleanOrphanedInterviews() {
    try {
      const interviews = this.getAllInterviews()
      const valid = interviews.filter(interview => {
        const job = this._validateJob(interview.jobId)
        return job !== null
      })

      const cleanedCount = interviews.length - valid.length
      
      if (cleanedCount === 0) {
        return { success: true, count: 0 }
      }

      const saveResult = storageService.save(this.getStorageKey(), valid)
      if (!saveResult.success) {
        return {
          success: false,
          error: '清理失败'
        }
      }

      return {
        success: true,
        count: cleanedCount
      }
    } catch (error) {
      errorHandler.handleSilent(error, 'interviewService:cleanOrphanedInterviews')
      return {
        success: false,
        error: error.message
      }
    }
  }
}

// 创建单例实例
const interviewService = new InterviewService()

module.exports = interviewService
