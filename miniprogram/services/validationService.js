// services/validationService.js - 数据验证服务

const { JOB_STATUS, JOB_TYPES, APPLY_CHANNELS, PRIORITIES, INTERVIEW_ROUNDS, INTERVIEW_FORMATS, INTERVIEW_RESULTS, NOTE_CATEGORIES } = require('../config/enums')
const { BUSINESS_CONFIG } = require('../config/constants')

const app = getApp()

/**
 * 数据验证服务
 * 确保数据完整性和合法性
 */
class ValidationService {
  /**
   * 验证字符串字段（通用方法）
   * @param {*} value - 字段值
   * @param {string} fieldName - 字段名称
   * @param {Object} rules - 验证规则
   * @returns {Array} 错误列表
   */
  validateStringField(value, fieldName, rules = {}) {
    const errors = []
    const {
      required = false,
      minLength = 0,
      maxLength = Infinity,
      pattern = null,
      allowEmpty = false
    } = rules

    // 类型检查
    if (value !== undefined && value !== null && typeof value !== 'string') {
      errors.push(`${fieldName}必须是字符串类型`)
      return errors
    }

    // 必填检查
    if (required) {
      if (value === undefined || value === null) {
        errors.push(`${fieldName}不能为空`)
        return errors
      }
      
      const trimmed = value.trim()
      if (trimmed === '' && !allowEmpty) {
        errors.push(`${fieldName}不能为空`)
        return errors
      }
    }

    // 如果非必填且为空，跳过后续检查
    if (!value) return errors

    const trimmed = value.trim()

    // 长度检查
    if (trimmed.length < minLength) {
      errors.push(`${fieldName}不能少于${minLength}个字符`)
    }

    if (trimmed.length > maxLength) {
      errors.push(`${fieldName}不能超过${maxLength}个字符`)
    }

    // 格式检查
    if (pattern && !pattern.test(trimmed)) {
      errors.push(`${fieldName}格式不正确`)
    }

    return errors
  }

  /**
   * 验证数字字段
   * @param {*} value - 字段值
   * @param {string} fieldName - 字段名称
   * @param {Object} rules - 验证规则
   * @returns {Array} 错误列表
   */
  validateNumberField(value, fieldName, rules = {}) {
    const errors = []
    const {
      required = false,
      min = -Infinity,
      max = Infinity,
      integer = false
    } = rules

    // 必填检查
    if (required && (value === undefined || value === null)) {
      errors.push(`${fieldName}不能为空`)
      return errors
    }

    // 如果非必填且为空，跳过后续检查
    if (value === undefined || value === null) return errors

    // 类型检查
    if (typeof value !== 'number' || isNaN(value)) {
      errors.push(`${fieldName}必须是数字`)
      return errors
    }

    // 整数检查
    if (integer && !Number.isInteger(value)) {
      errors.push(`${fieldName}必须是整数`)
    }

    // 范围检查
    if (value < min) {
      errors.push(`${fieldName}不能小于${min}`)
    }

    if (value > max) {
      errors.push(`${fieldName}不能大于${max}`)
    }

    return errors
  }

  /**
   * 验证数组字段
   * @param {*} value - 字段值
   * @param {string} fieldName - 字段名称
   * @param {Object} rules - 验证规则
   * @returns {Array} 错误列表
   */
  validateArrayField(value, fieldName, rules = {}) {
    const errors = []
    const {
      required = false,
      minLength = 0,
      maxLength = Infinity,
      itemValidator = null
    } = rules

    // 必填检查
    if (required && (!value || !Array.isArray(value) || value.length === 0)) {
      errors.push(`${fieldName}不能为空`)
      return errors
    }

    // 如果非必填且为空，跳过后续检查
    if (!value) return errors

    // 类型检查
    if (!Array.isArray(value)) {
      errors.push(`${fieldName}必须是数组`)
      return errors
    }

    // 长度检查
    if (value.length < minLength) {
      errors.push(`${fieldName}至少需要${minLength}项`)
    }

    if (value.length > maxLength) {
      errors.push(`${fieldName}不能超过${maxLength}项`)
    }

    // 元素验证
    if (itemValidator) {
      value.forEach((item, index) => {
        const itemErrors = itemValidator(item, index)
        errors.push(...itemErrors)
      })
    }

    return errors
  }

  /**
   * 验证枚举字段
   * @param {*} value - 字段值
   * @param {string} fieldName - 字段名称
   * @param {Array} allowedValues - 允许的值列表
   * @param {boolean} required - 是否必填
   * @returns {Array} 错误列表
   */
  validateEnumField(value, fieldName, allowedValues, required = false) {
    const errors = []

    if (required && !value) {
      errors.push(`${fieldName}不能为空`)
      return errors
    }

    if (!value) return errors

    if (!allowedValues.includes(value)) {
      errors.push(`${fieldName}的值不合法，允许的值：${allowedValues.join('、')}`)
    }

    return errors
  }

  /**
   * 验证日期字段
   * @param {string} value - 日期字符串
   * @param {string} fieldName - 字段名称
   * @param {Object} rules - 验证规则
   * @returns {Array} 错误列表
   */
  validateDateField(value, fieldName, rules = {}) {
    const errors = []
    const {
      required = false,
      format = 'YYYY-MM-DD',
      min = null,
      max = null
    } = rules

    if (required && !value) {
      errors.push(`${fieldName}不能为空`)
      return errors
    }

    if (!value) return errors

    // 格式检查
    let pattern
    if (format === 'YYYY-MM-DD') {
      pattern = /^\d{4}-\d{2}-\d{2}$/
    } else if (format === 'YYYY-MM-DD HH:mm') {
      pattern = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/
    }

    if (pattern && !pattern.test(value)) {
      errors.push(`${fieldName}格式不正确，应为${format}`)
      return errors
    }

    // 日期有效性检查
    const date = new Date(value.replace(' ', 'T'))
    if (isNaN(date.getTime())) {
      errors.push(`${fieldName}不是有效的日期`)
      return errors
    }

    // 年份范围检查（防止异常日期）
    const year = date.getFullYear()
    if (year < 1900 || year > 2100) {
      errors.push(`${fieldName}的年份超出合理范围（1900-2100）`)
    }

    // 日期范围检查
    if (min) {
      const minDate = new Date(min)
      if (date < minDate) {
        errors.push(`${fieldName}不能早于${min}`)
      }
    }

    if (max) {
      const maxDate = new Date(max)
      if (date > maxDate) {
        errors.push(`${fieldName}不能晚于${max}`)
      }
    }

    return errors
  }
  /**
   * 验证岗位数据
   * @param {Object} jobData - 岗位数据对象
   * @returns {Object} {valid: boolean, errors: Array<{field: string, message: string}>}
   */
  validateJob(jobData) {
    const errors = []
    
    // 验证公司名称
    errors.push(...this.validateStringField(
      jobData.companyName,
      '公司名称',
      { required: true, maxLength: 100 }
    ))
    
    // 验证岗位名称
    errors.push(...this.validateStringField(
      jobData.position,
      '岗位名称',
      { required: true, maxLength: 100 }
    ))
    
    // 验证岗位类型
    errors.push(...this.validateEnumField(
      jobData.type,
      '岗位类型',
      JOB_TYPES,
      false
    ))
    
    // 验证状态
    errors.push(...this.validateEnumField(
      jobData.status,
      '岗位状态',
      Object.values(JOB_STATUS),
      false
    ))
    
    // 验证投递渠道
    errors.push(...this.validateEnumField(
      jobData.channel,
      '投递渠道',
      APPLY_CHANNELS,
      false
    ))
    
    // 验证优先级
    errors.push(...this.validateEnumField(
      jobData.priority,
      '优先级',
      PRIORITIES,
      false
    ))
    
    // 验证其他字符串字段
    errors.push(...this.validateStringField(
      jobData.location,
      '工作地点',
      { maxLength: 100 }
    ))
    
    errors.push(...this.validateStringField(
      jobData.salary,
      '薪资范围',
      { maxLength: 50 }
    ))
    
    errors.push(...this.validateStringField(
      jobData.description,
      '岗位描述',
      { maxLength: 1000 }
    ))
    
    errors.push(...this.validateStringField(
      jobData.notes,
      '备注信息',
      { maxLength: 500 }
    ))
    
    // 验证投递日期
    if (jobData.applyDate) {
      errors.push(...this.validateDateField(
        jobData.applyDate,
        '投递日期',
        { format: 'YYYY-MM-DD' }
      ))
    }
    
    return {
      valid: errors.length === 0,
      errors: errors.map(msg => ({ field: 'unknown', message: msg }))
    }
  }

  /**
   * 验证面试数据
   * @param {Object} interviewData - 面试数据对象
   * @returns {Object} {valid: boolean, errors: Array<{field: string, message: string}>}
   */
  validateInterview(interviewData) {
    const errors = []
    
    // 验证必填字段 - jobId
    errors.push(...this.validateStringField(
      interviewData.jobId,
      '关联岗位',
      { required: true }
    ))
    
    // 验证面试日期（只需要日期，不需要时分）
    if (interviewData.interviewDate) {
      errors.push(...this.validateDateField(
        interviewData.interviewDate,
        '面试日期',
        { format: 'YYYY-MM-DD' }
      ))
    }
    
    // 验证面试轮次
    errors.push(...this.validateEnumField(
      interviewData.round,
      '面试轮次',
      INTERVIEW_ROUNDS,
      false
    ))
    
    // 验证面试形式
    errors.push(...this.validateEnumField(
      interviewData.format,
      '面试形式',
      INTERVIEW_FORMATS,
      false
    ))
    
    // 验证面试结果
    errors.push(...this.validateEnumField(
      interviewData.result,
      '面试结果',
      INTERVIEW_RESULTS,
      false
    ))
    
    // 验证字符串字段
    errors.push(...this.validateStringField(
      interviewData.interviewer,
      '面试官信息',
      { maxLength: 100 }
    ))
    
    errors.push(...this.validateStringField(
      interviewData.selfEvaluation,
      '自我评价',
      { maxLength: 1000 }
    ))
    
    errors.push(...this.validateStringField(
      interviewData.improvement,
      '待改进点',
      { maxLength: 500 }
    ))
    
    errors.push(...this.validateStringField(
      interviewData.notes,
      '备注信息',
      { maxLength: 500 }
    ))
    
    // 验证面试题目数组
    if (interviewData.questions) {
      errors.push(...this.validateArrayField(
        interviewData.questions,
        '面试题目',
        {
          maxLength: 20,
          itemValidator: (item, index) => {
            return this.validateStringField(
              item,
              `第${index + 1}个问题`,
              { maxLength: 500 }
            )
          }
        }
      ))
    }
    
    return {
      valid: errors.length === 0,
      errors: errors.map(msg => ({ field: 'unknown', message: msg }))
    }
  }

  /**
   * 验证打卡数据
   * @param {Object} checkInData - 打卡数据对象
   * @returns {Object} {valid: boolean, errors: Array<{field: string, message: string}>}
   */
  validateCheckIn(checkInData) {
    const errors = []
    
    // 验证日期
    errors.push(...this.validateDateField(
      checkInData.date,
      '打卡日期',
      { required: true, format: 'YYYY-MM-DD' }
    ))
    
    // 验证投递数量
    if (checkInData.applyCount !== undefined) {
      errors.push(...this.validateNumberField(
        checkInData.applyCount,
        '投递数量',
        { min: 0, max: 100, integer: true }
      ))
    }
    
    // 验证面试数量
    if (checkInData.interviewCount !== undefined) {
      errors.push(...this.validateNumberField(
        checkInData.interviewCount,
        '面试数量',
        { min: 0, max: 50, integer: true }
      ))
    }
    
    // 验证总结
    errors.push(...this.validateStringField(
      checkInData.summary,
      '今日总结',
      { maxLength: 500 }
    ))
    
    return {
      valid: errors.length === 0,
      errors: errors.map(msg => ({ field: 'unknown', message: msg }))
    }
  }

  /**
   * 验证笔记数据
   * @param {Object} noteData - 笔记数据对象
   * @returns {Object} {valid: boolean, errors: Array<{field: string, message: string}>}
   */
  validateNote(noteData) {
    const errors = []
    
    // 验证标题
    errors.push(...this.validateStringField(
      noteData.title,
      '标题',
      { required: true, maxLength: 200 }
    ))
    
    // 验证内容
    errors.push(...this.validateStringField(
      noteData.content,
      '内容',
      { required: true, maxLength: 10000 }
    ))
    
    // 验证分类
    errors.push(...this.validateEnumField(
      noteData.category,
      '笔记分类',
      NOTE_CATEGORIES,
      false
    ))
    
    return {
      valid: errors.length === 0,
      errors: errors.map(msg => ({ field: 'unknown', message: msg }))
    }
  }

  /**
   * 显示验证错误提示
   * @param {Array} errors - 错误数组
   */
  showValidationErrors(errors) {
    if (errors.length === 0) return
    
    const message = errors.map(e => e.message).join('\n')
    wx.showModal({
      title: '数据验证失败',
      content: message,
      showCancel: false
    })
  }
}

// 创建单例实例
const validationService = new ValidationService()

module.exports = validationService
