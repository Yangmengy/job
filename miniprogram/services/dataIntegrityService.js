// services/dataIntegrityService.js - 数据完整性检查服务

const { STORAGE_KEYS } = require('../config/constants')
const storageService = require('./storageService')
const { errorHandler } = require('../utils/errorHandler')

/**
 * 数据完整性检查服务
 */
class DataIntegrityService {
  /**
   * 检查数据完整性
   * @returns {Object} {valid: boolean, errors: Array, warnings: Array, fixed: Array}
   */
  check() {
    const report = {
      valid: true,
      errors: [],
      warnings: [],
      fixed: []
    }

    try {
      // 获取所有数据
      const jobs = storageService.get(STORAGE_KEYS.JOBS, [])
      const interviews = storageService.get(STORAGE_KEYS.INTERVIEWS, [])
      const checkIns = storageService.get(STORAGE_KEYS.CHECK_INS, [])
      const notes = storageService.get(STORAGE_KEYS.NOTES, [])

      // 1. 检查孤儿面试记录
      this.checkOrphanInterviews(jobs, interviews, report)

      // 2. 检查重复ID
      this.checkDuplicateIds(jobs, interviews, checkIns, notes, report)

      // 3. 检查必填字段
      this.checkRequiredFields(jobs, interviews, report)

      // 4. 检查日期格式
      this.checkDateFormats(jobs, interviews, checkIns, report)

      // 5. 检查数据类型
      this.checkDataTypes(jobs, interviews, checkIns, report)

    } catch (error) {
      errorHandler.handleSilent(error, 'dataIntegrity:check')
      report.errors.push({
        type: 'system_error',
        message: '检查过程中出现错误',
        error: error.message
      })
      report.valid = false
    }

    return report
  }

  /**
   * 检查孤儿面试记录
   */
  checkOrphanInterviews(jobs, interviews, report) {
    const jobIds = new Set(jobs.map(j => j.id))

    interviews.forEach(interview => {
      if (!jobIds.has(interview.jobId)) {
        report.warnings.push({
          type: 'orphan_interview',
          message: `面试记录关联的岗位不存在`,
          interviewId: interview.id,
          jobId: interview.jobId
        })
      }
    })
  }

  /**
   * 检查重复ID
   */
  checkDuplicateIds(jobs, interviews, checkIns, notes, report) {
    const allIds = []
    
    jobs.forEach(j => allIds.push({ id: j.id, type: 'job' }))
    interviews.forEach(i => allIds.push({ id: i.id, type: 'interview' }))
    checkIns.forEach(c => allIds.push({ id: c.id, type: 'checkIn' }))
    notes.forEach(n => allIds.push({ id: n.id, type: 'note' }))

    const idMap = new Map()
    allIds.forEach(item => {
      if (idMap.has(item.id)) {
        idMap.get(item.id).push(item.type)
      } else {
        idMap.set(item.id, [item.type])
      }
    })

    idMap.forEach((types, id) => {
      if (types.length > 1) {
        report.errors.push({
          type: 'duplicate_id',
          message: `发现重复的ID: ${id}`,
          id,
          types
        })
        report.valid = false
      }
    })
  }

  /**
   * 检查必填字段
   */
  checkRequiredFields(jobs, interviews, report) {
    // 检查岗位
    jobs.forEach(job => {
      if (!job.id || !job.companyName || !job.position) {
        report.errors.push({
          type: 'missing_required',
          message: `岗位记录缺少必填字段`,
          jobId: job.id || 'unknown',
          missing: [
            !job.id && 'id',
            !job.companyName && 'companyName',
            !job.position && 'position'
          ].filter(Boolean)
        })
        report.valid = false
      }
    })

    // 检查面试
    interviews.forEach(interview => {
      if (!interview.id || !interview.jobId) {
        report.errors.push({
          type: 'missing_required',
          message: `面试记录缺少必填字段`,
          interviewId: interview.id || 'unknown',
          missing: [
            !interview.id && 'id',
            !interview.jobId && 'jobId'
          ].filter(Boolean)
        })
        report.valid = false
      }
    })
  }

  /**
   * 检查日期格式
   */
  checkDateFormats(jobs, interviews, checkIns, report) {
    const datePattern = /^\d{4}-\d{2}-\d{2}$/
    const dateTimePattern = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/

    // 检查岗位投递日期
    jobs.forEach(job => {
      if (job.applyDate && !datePattern.test(job.applyDate)) {
        report.warnings.push({
          type: 'invalid_date_format',
          message: `岗位投递日期格式不正确`,
          jobId: job.id,
          value: job.applyDate
        })
      }
    })

    // 检查面试时间
    interviews.forEach(interview => {
      if (interview.interviewDate && !dateTimePattern.test(interview.interviewDate)) {
        report.warnings.push({
          type: 'invalid_datetime_format',
          message: `面试时间格式不正确`,
          interviewId: interview.id,
          value: interview.interviewDate
        })
      }
    })

    // 检查打卡日期
    checkIns.forEach(checkIn => {
      if (checkIn.date && !datePattern.test(checkIn.date)) {
        report.warnings.push({
          type: 'invalid_date_format',
          message: `打卡日期格式不正确`,
          checkInId: checkIn.id,
          value: checkIn.date
        })
      }
    })
  }

  /**
   * 检查数据类型
   */
  checkDataTypes(jobs, interviews, checkIns, report) {
    // 检查打卡数量字段
    checkIns.forEach(checkIn => {
      if (checkIn.applyCount !== undefined && typeof checkIn.applyCount !== 'number') {
        report.warnings.push({
          type: 'invalid_data_type',
          message: `打卡记录的投递数量类型不正确`,
          checkInId: checkIn.id,
          field: 'applyCount',
          value: checkIn.applyCount
        })
      }

      if (checkIn.interviewCount !== undefined && typeof checkIn.interviewCount !== 'number') {
        report.warnings.push({
          type: 'invalid_data_type',
          message: `打卡记录的面试数量类型不正确`,
          checkInId: checkIn.id,
          field: 'interviewCount',
          value: checkIn.interviewCount
        })
      }
    })
  }

  /**
   * 修复数据完整性问题
   * @param {Object} report - 检查报告
   * @returns {Object} {success: boolean, fixed: number}
   */
  repair(report) {
    let fixed = 0

    try {
      const interviews = storageService.get(STORAGE_KEYS.INTERVIEWS, [])

      // 修复孤儿面试记录（删除）
      const orphanInterviewIds = report.warnings
        .filter(w => w.type === 'orphan_interview')
        .map(w => w.interviewId)

      if (orphanInterviewIds.length > 0) {
        const cleanedInterviews = interviews.filter(
          i => !orphanInterviewIds.includes(i.id)
        )
        
        const result = storageService.save(STORAGE_KEYS.INTERVIEWS, cleanedInterviews)
        if (result.success) {
          fixed += orphanInterviewIds.length
        }
      }

      return {
        success: true,
        fixed
      }

    } catch (error) {
      errorHandler.handleSilent(error, 'dataIntegrity:repair')
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * 自动检查并修复（在应用启动时调用）
   */
  autoCheckAndRepair() {
    try {
      const report = this.check()

      // 如果有警告，自动修复
      if (report.warnings.length > 0) {
        console.log('发现数据完整性警告，尝试修复...')
        const repairResult = this.repair(report)
        console.log(`修复完成，共修复${repairResult.fixed}个问题`)
      }

      // 如果有严重错误，记录日志
      if (!report.valid) {
        console.error('数据完整性检查失败:', report.errors)
        errorHandler.handleSilent(
          new Error('数据完整性检查失败'),
          'dataIntegrity:autoCheck'
        )
      }

      return report

    } catch (error) {
      errorHandler.handleSilent(error, 'dataIntegrity:autoCheckAndRepair')
      return null
    }
  }
}

// 创建单例
const dataIntegrityService = new DataIntegrityService()

module.exports = dataIntegrityService
