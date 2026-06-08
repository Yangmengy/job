// utils/idGenerator.js - ID生成工具

/**
 * 生成唯一ID
 * 格式: prefix_timestamp_random
 * @param {string} prefix - ID前缀
 * @returns {string} 唯一ID
 */
function generateId(prefix) {
  const timestamp = Date.now()
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `${prefix}_${timestamp}_${random}`
}

/**
 * 生成打卡记录ID
 * @returns {string}
 */
function generateCheckInId() {
  return generateId('checkin')
}

/**
 * 生成岗位ID
 * @returns {string}
 */
function generateJobId() {
  return generateId('job')
}

/**
 * 生成面试记录ID
 * @returns {string}
 */
function generateInterviewId() {
  return generateId('interview')
}

/**
 * 生成笔记ID
 * @returns {string}
 */
function generateNoteId() {
  return generateId('note')
}

module.exports = {
  generateId,
  generateCheckInId,
  generateJobId,
  generateInterviewId,
  generateNoteId
}
