// services/jobService.js - 岗位管理服务

const storageService = require('./storageService')
const validationService = require('./validationService')
const { generateJobId } = require('../utils/idGenerator')
const { eventBus, EVENTS } = require('../utils/eventBus')
const { errorHandler } = require('../utils/errorHandler')
const { STORAGE_KEYS } = require('../config/constants')
const { JOB_STATUS } = require('../config/enums')

const app = getApp()

/**
 * 岗位管理服务
 */
class JobService {
  /**
   * 获取 storage key
   */
  getStorageKey() {
    return STORAGE_KEYS.JOBS
  }

  /**
   * 创建新岗位
   * @param {Object} jobData - 岗位数据
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  createJob(jobData) {
    // 数据验证
    const validation = validationService.validateJob(jobData)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors[0].message,
        errors: validation.errors
      }
    }

    // 生成完整的岗位记录
    const now = Date.now()
    const job = {
      id: generateJobId(),
      companyName: jobData.companyName.trim(),
      position: jobData.position.trim(),
      type: jobData.type || '',
      location: jobData.location || '',
      salary: jobData.salary || '',
      applyDate: jobData.applyDate || '',
      channel: jobData.channel || '',
      description: jobData.description || '',
      status: jobData.status || JOB_STATUS.PENDING,
      priority: jobData.priority || '中',
      notes: jobData.notes || '',
      createTime: now,
      updateTime: now
    }

    // 保存到 storage
    const jobs = this.getAllJobs()
    jobs.push(job)
    
    const saveResult = storageService.save(this.getStorageKey(), jobs)
    if (!saveResult.success) {
      return {
        success: false,
        error: '保存失败，请重试'
      }
    }

    return {
      success: true,
      data: job
    }
  }

  /**
   * 更新岗位
   * @param {string} jobId - 岗位ID
   * @param {Object} updates - 更新的字段
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  updateJob(jobId, updates) {
    const jobs = this.getAllJobs()
    const index = jobs.findIndex(j => j.id === jobId)
    
    if (index === -1) {
      return {
        success: false,
        error: '岗位不存在'
      }
    }

    // 合并更新
    const updatedJob = {
      ...jobs[index],
      ...updates,
      updateTime: Date.now()
    }

    // 验证更新后的数据
    const validation = validationService.validateJob(updatedJob)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors[0].message,
        errors: validation.errors
      }
    }

    jobs[index] = updatedJob
    
    const saveResult = storageService.save(this.getStorageKey(), jobs)
    if (!saveResult.success) {
      return {
        success: false,
        error: '更新失败，请重试'
      }
    }

    return {
      success: true,
      data: updatedJob
    }
  }

  /**
   * 删除岗位及关联的面试记录
   * @param {string} jobId - 岗位ID
   * @returns {Object} {success: boolean, error?: string}
   */
  deleteJob(jobId) {
    try {
      const jobs = this.getAllJobs()
      const index = jobs.findIndex(j => j.id === jobId)
      
      if (index === -1) {
        return {
          success: false,
          error: '岗位不存在'
        }
      }

      // 删除岗位
      jobs.splice(index, 1)
      
      const saveResult = storageService.save(this.getStorageKey(), jobs)
      if (!saveResult.success) {
        return {
          success: false,
          error: '删除失败，请重试'
        }
      }

      // 通过事件总线通知删除，避免循环依赖
      eventBus.emit(EVENTS.JOB_DELETED, { jobId })

      return { success: true }
    } catch (error) {
      errorHandler.handleSilent(error, 'jobService:deleteJob')
      return {
        success: false,
        error: error.message || '删除失败'
      }
    }
  }

  /**
   * 获取所有岗位
   * @param {Object} filters - 筛选条件 {status: string[], keyword: string, sortBy: string, sortOrder: string}
   * @returns {Array} 岗位列表
   */
  getAllJobs(filters = {}) {
    let jobs = storageService.get(this.getStorageKey(), [])

    // 按状态筛选
    if (filters.status && filters.status.length > 0) {
      jobs = jobs.filter(job => filters.status.includes(job.status))
    }

    // 按关键词搜索
    if (filters.keyword) {
      const keyword = filters.keyword.toLowerCase().trim()
      jobs = jobs.filter(job => 
        job.companyName.toLowerCase().includes(keyword) ||
        job.position.toLowerCase().includes(keyword)
      )
    }

    // 排序
    if (filters.sortBy) {
      jobs = this.sortJobs(jobs, filters.sortBy, filters.sortOrder || 'desc')
    }

    return jobs
  }

  /**
   * 排序岗位列表
   * @param {Array} jobs - 岗位列表
   * @param {string} sortBy - 排序字段 (createTime|updateTime|priority)
   * @param {string} sortOrder - 排序顺序 (asc|desc)
   * @returns {Array}
   */
  sortJobs(jobs, sortBy, sortOrder = 'desc') {
    const sorted = [...jobs]
    
    if (sortBy === 'priority') {
      const priorityOrder = { '高': 0, '中': 1, '低': 2 }
      sorted.sort((a, b) => {
        const orderA = priorityOrder[a.priority] ?? 1
        const orderB = priorityOrder[b.priority] ?? 1
        return sortOrder === 'asc' ? orderA - orderB : orderB - orderA
      })
    } else if (sortBy === 'createTime' || sortBy === 'updateTime') {
      sorted.sort((a, b) => {
        return sortOrder === 'asc' 
          ? a[sortBy] - b[sortBy]
          : b[sortBy] - a[sortBy]
      })
    }
    
    return sorted
  }

  /**
   * 根据ID获取岗位
   * @param {string} jobId - 岗位ID
   * @returns {Object|null}
   */
  getJobById(jobId) {
    const jobs = this.getAllJobs()
    return jobs.find(j => j.id === jobId) || null
  }

  /**
   * 搜索岗位
   * @param {string} keyword - 搜索关键词
   * @returns {Array} 匹配的岗位列表
   */
  searchJobs(keyword) {
    if (!keyword || keyword.trim() === '') {
      return this.getAllJobs()
    }

    return this.getAllJobs({ keyword })
  }

  /**
   * 获取状态统计
   * @returns {Object} {status: count}
   */
  getStatusCounts() {
    const jobs = this.getAllJobs()
    const counts = {}
    
    Object.values(JOB_STATUS).forEach(status => {
      counts[status] = 0
    })
    
    jobs.forEach(job => {
      if (counts[job.status] !== undefined) {
        counts[job.status]++
      }
    })
    
    return counts
  }

  /**
   * 按渠道分组统计
   * @returns {Array} [{channel, count, jobs}]
   */
  getJobsByChannel() {
    const jobs = this.getAllJobs()
    const channelMap = {}
    
    jobs.forEach(job => {
      const channel = job.channel || '其他'
      if (!channelMap[channel]) {
        channelMap[channel] = {
          channel,
          count: 0,
          jobs: []
        }
      }
      channelMap[channel].count++
      channelMap[channel].jobs.push(job)
    })
    
    return Object.values(channelMap).sort((a, b) => b.count - a.count)
  }

  /**
   * 获取最近更新的岗位
   * @param {number} limit - 数量限制
   * @returns {Array}
   */
  getRecentJobs(limit = 10) {
    const jobs = this.getAllJobs()
    return jobs
      .sort((a, b) => b.updateTime - a.updateTime)
      .slice(0, limit)
  }
}

// 创建单例实例
const jobService = new JobService()

module.exports = jobService
