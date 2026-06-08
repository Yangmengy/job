// services/backupService.js - 数据备份服务

const storageService = require('./storageService')
const { STORAGE_KEYS, STORAGE_CONFIG } = require('../config/constants')
const { errorHandler } = require('../utils/errorHandler')
const { eventBus, EVENTS } = require('../utils/eventBus')

/**
 * 数据备份服务
 */
class BackupService {
  /**
   * 创建备份
   * @returns {Object} {success: boolean, backup?: Object, error?: string}
   */
  createBackup() {
    try {
      // 获取所有数据
      const backupData = {
        version: '1.0.0',
        timestamp: Date.now(),
        data: {
          jobs: storageService.get(STORAGE_KEYS.JOBS, []),
          interviews: storageService.get(STORAGE_KEYS.INTERVIEWS, []),
          checkIns: storageService.get(STORAGE_KEYS.CHECK_INS, []),
          notes: storageService.get(STORAGE_KEYS.NOTES, []),
          settings: storageService.get(STORAGE_KEYS.SETTINGS, {})
        },
        stats: {
          jobsCount: 0,
          interviewsCount: 0,
          checkInsCount: 0,
          notesCount: 0
        }
      }

      // 计算统计信息
      backupData.stats.jobsCount = backupData.data.jobs.length
      backupData.stats.interviewsCount = backupData.data.interviews.length
      backupData.stats.checkInsCount = backupData.data.checkIns.length
      backupData.stats.notesCount = backupData.data.notes.length

      // 保存备份
      const backupKey = `backup_${Date.now()}`
      const saveResult = storageService.save(backupKey, backupData)

      if (!saveResult.success) {
        return {
          success: false,
          error: '备份保存失败'
        }
      }

      // 更新备份列表
      const backups = this.getBackupList()
      backups.push({
        key: backupKey,
        timestamp: backupData.timestamp,
        version: backupData.version,
        size: storageService.estimateSize(backupData),
        stats: backupData.stats
      })

      // 只保留最近的备份
      const maxBackups = 10
      while (backups.length > maxBackups) {
        const toDelete = backups.shift()
        storageService.remove(toDelete.key)
      }

      storageService.save(STORAGE_KEYS.BACKUP_LIST, backups)

      // 触发备份成功事件
      eventBus.emit(EVENTS.DATA_BACKUP_SUCCESS, { 
        backupKey,
        timestamp: backupData.timestamp 
      })

      console.log('数据备份成功:', backupKey)

      return {
        success: true,
        backup: {
          key: backupKey,
          timestamp: backupData.timestamp,
          stats: backupData.stats
        }
      }

    } catch (error) {
      errorHandler.handleSilent(error, 'backupService:createBackup')
      eventBus.emit(EVENTS.DATA_BACKUP_FAILED, { error: error.message })
      
      return {
        success: false,
        error: error.message || '备份失败'
      }
    }
  }

  /**
   * 获取备份列表
   * @returns {Array}
   */
  getBackupList() {
    return storageService.get(STORAGE_KEYS.BACKUP_LIST, [])
  }

  /**
   * 获取备份详情
   * @param {string} backupKey - 备份键名
   * @returns {Object|null}
   */
  getBackupDetail(backupKey) {
    try {
      return storageService.get(backupKey, null)
    } catch (error) {
      errorHandler.handleSilent(error, 'backupService:getBackupDetail')
      return null
    }
  }

  /**
   * 恢复备份
   * @param {string} backupKey - 备份键名
   * @returns {Object} {success: boolean, error?: string}
   */
  restore(backupKey) {
    try {
      const backup = this.getBackupDetail(backupKey)

      if (!backup) {
        return {
          success: false,
          error: '备份不存在'
        }
      }

      // 验证备份数据
      if (!backup.data || !backup.version) {
        return {
          success: false,
          error: '备份数据格式不正确'
        }
      }

      // 在恢复前创建当前数据的备份
      const currentBackup = this.createBackup()
      if (!currentBackup.success) {
        console.warn('无法创建当前数据备份，继续恢复...')
      }

      // 恢复数据
      const results = []
      
      results.push(storageService.save(STORAGE_KEYS.JOBS, backup.data.jobs || []))
      results.push(storageService.save(STORAGE_KEYS.INTERVIEWS, backup.data.interviews || []))
      results.push(storageService.save(STORAGE_KEYS.CHECK_INS, backup.data.checkIns || []))
      results.push(storageService.save(STORAGE_KEYS.NOTES, backup.data.notes || []))
      results.push(storageService.save(STORAGE_KEYS.SETTINGS, backup.data.settings || {}))

      // 检查是否全部成功
      const allSuccess = results.every(r => r.success)

      if (!allSuccess) {
        return {
          success: false,
          error: '部分数据恢复失败'
        }
      }

      console.log('数据恢复成功:', backupKey)

      return {
        success: true
      }

    } catch (error) {
      errorHandler.handleSilent(error, 'backupService:restore')
      
      return {
        success: false,
        error: error.message || '恢复失败'
      }
    }
  }

  /**
   * 删除备份
   * @param {string} backupKey - 备份键名
   * @returns {Object} {success: boolean, error?: string}
   */
  deleteBackup(backupKey) {
    try {
      // 删除备份数据
      storageService.remove(backupKey)

      // 从备份列表中移除
      let backups = this.getBackupList()
      backups = backups.filter(b => b.key !== backupKey)
      storageService.save(STORAGE_KEYS.BACKUP_LIST, backups)

      return {
        success: true
      }

    } catch (error) {
      errorHandler.handleSilent(error, 'backupService:deleteBackup')
      
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * 自动备份（每天一次）
   * @returns {Object} {success: boolean, skipped?: boolean}
   */
  autoBackup() {
    try {
      const lastBackupTime = storageService.get(STORAGE_KEYS.LAST_BACKUP_TIME, 0)
      const now = Date.now()
      const interval = STORAGE_CONFIG.AUTO_BACKUP_INTERVAL || 24 * 60 * 60 * 1000

      // 检查是否需要备份
      if (now - lastBackupTime < interval) {
        return {
          success: true,
          skipped: true,
          message: '距离上次备份时间太短，跳过'
        }
      }

      // 创建备份
      const result = this.createBackup()

      if (result.success) {
        storageService.save(STORAGE_KEYS.LAST_BACKUP_TIME, now)
        console.log('自动备份完成')
      }

      return result

    } catch (error) {
      errorHandler.handleSilent(error, 'backupService:autoBackup')
      
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * 导出备份数据为JSON字符串
   * @param {string} backupKey - 备份键名
   * @returns {Object} {success: boolean, json?: string, error?: string}
   */
  exportToJSON(backupKey) {
    try {
      const backup = this.getBackupDetail(backupKey)

      if (!backup) {
        return {
          success: false,
          error: '备份不存在'
        }
      }

      const json = JSON.stringify(backup, null, 2)

      return {
        success: true,
        json
      }

    } catch (error) {
      errorHandler.handleSilent(error, 'backupService:exportToJSON')
      
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * 从JSON字符串导入备份
   * @param {string} json - JSON字符串
   * @returns {Object} {success: boolean, error?: string}
   */
  importFromJSON(json) {
    try {
      const backup = JSON.parse(json)

      // 验证数据格式
      if (!backup.data || !backup.version) {
        return {
          success: false,
          error: '数据格式不正确'
        }
      }

      // 创建新的备份
      const backupKey = `backup_imported_${Date.now()}`
      const saveResult = storageService.save(backupKey, backup)

      if (!saveResult.success) {
        return {
          success: false,
          error: '保存失败'
        }
      }

      // 添加到备份列表
      const backups = this.getBackupList()
      backups.push({
        key: backupKey,
        timestamp: backup.timestamp || Date.now(),
        version: backup.version,
        size: storageService.estimateSize(backup),
        imported: true
      })

      storageService.save(STORAGE_KEYS.BACKUP_LIST, backups)

      return {
        success: true,
        backupKey
      }

    } catch (error) {
      errorHandler.handleSilent(error, 'backupService:importFromJSON')
      
      return {
        success: false,
        error: '导入失败：' + error.message
      }
    }
  }

  /**
   * 清理所有备份
   * @returns {Object} {success: boolean, count: number}
   */
  clearAllBackups() {
    try {
      const backups = this.getBackupList()
      let count = 0

      backups.forEach(backup => {
        storageService.remove(backup.key)
        count++
      })

      storageService.save(STORAGE_KEYS.BACKUP_LIST, [])

      return {
        success: true,
        count
      }

    } catch (error) {
      errorHandler.handleSilent(error, 'backupService:clearAllBackups')
      
      return {
        success: false,
        error: error.message
      }
    }
  }
}

// 创建单例
const backupService = new BackupService()

module.exports = backupService
