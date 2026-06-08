// config/enums.js - 枚举定义

/**
 * 岗位状态枚举
 */
const JOB_STATUS = {
  PENDING: '待投递',
  APPLIED: '已投递',
  SCREENING: '简历筛选中',
  INTERVIEW_SCHEDULED: '待面试',
  INTERVIEWING: '面试中',
  PASSED: '已通过',
  REJECTED: '已拒绝',
  ABANDONED: '已放弃'
}

/**
 * 岗位类型枚举
 */
const JOB_TYPES = ['实习', '秋招', '春招', '社招']

/**
 * 投递渠道枚举
 */
const APPLY_CHANNELS = ['官网', '内推', '招聘网站', '其他']

/**
 * 优先级枚举
 */
const PRIORITIES = ['高', '中', '低']

/**
 * 面试轮次枚举
 */
const INTERVIEW_ROUNDS = ['一面', '二面', '三面', '终面', 'HR面']

/**
 * 面试形式枚举
 */
const INTERVIEW_FORMATS = ['线上', '线下']

/**
 * 面试结果枚举
 */
const INTERVIEW_RESULTS = ['待定', '通过', '未通过']

/**
 * 笔记分类枚举
 */
const NOTE_CATEGORIES = ['个人信息', '面试题', '面试经验', '求职技巧', '自我介绍']

/**
 * 主题枚举
 */
const THEMES = ['简洁', '商务']

module.exports = {
  JOB_STATUS,
  JOB_TYPES,
  APPLY_CHANNELS,
  PRIORITIES,
  INTERVIEW_ROUNDS,
  INTERVIEW_FORMATS,
  INTERVIEW_RESULTS,
  NOTE_CATEGORIES,
  THEMES
}
