// config/constants.js - 应用常量定义

/**
 * 存储键名常量
 */
const STORAGE_KEYS = {
  CHECK_INS: 'checkIns',
  JOBS: 'jobs',
  INTERVIEWS: 'interviews',
  NOTES: 'notes',
  SETTINGS: 'settings',
  USER_INFO: 'userInfo',
  BACKUP_LIST: 'backupList',
  LAST_BACKUP_TIME: 'lastBackupTime',
  ERROR_LOGS: 'errorLogs'
}

/**
 * 业务配置
 */
const BUSINESS_CONFIG = {
  MAX_JOBS: 1000,
  MAX_INTERVIEWS: 500,
  MAX_NOTES: 200,
  MAX_CHECK_INS: 365,
  UPCOMING_INTERVIEW_HOURS: 24,
  MAX_DISPLAYED_INTERVIEWS: 3,
  MAX_BACKUP_COUNT: 10,
  MAX_ERROR_LOGS: 100
}

/**
 * UI配置
 */
const UI_CONFIG = {
  TOAST_DURATION: 1500,
  TOAST_DURATION_LONG: 3000,
  MODAL_ANIMATION_DURATION: 300,
  DEBOUNCE_DELAY: 300,
  THROTTLE_DELAY: 500
}

/**
 * 存储配置
 */
const STORAGE_CONFIG = {
  WARNING_THRESHOLD: 0.8,  // 80%触发警告
  CRITICAL_THRESHOLD: 0.9, // 90%触发严重警告
  MAX_SIZE: 10240,  // 10MB
  AUTO_BACKUP_INTERVAL: 24 * 60 * 60 * 1000  // 24小时
}

module.exports = {
  STORAGE_KEYS,
  BUSINESS_CONFIG,
  UI_CONFIG,
  STORAGE_CONFIG
}
