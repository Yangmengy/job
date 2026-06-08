// services/BaseService.js - 基础服务类

const storageService = require('./storageService')
const { errorHandler } = require('../utils/errorHandler')

/**
 * 基础服务类
 * 提供通用的CRUD操作
 */
class BaseService {
  /**
   * 构造函数
   * @param {string} storageKey - 存储键名
   */
  constructor(storageKey) {
    this.storageKey = storageKey
  }

  /**
   * 获取所有记录
   * @returns {Array}
   */
  getAll() {
    try {
      return storageService.get(this.storageKey, [])
    } catch (error) {
      errorHandler.handleSilent(error, `${this.storageKey}:getAll`)
      return []
    }
  }

  /**
   * 保存所有记录
   * @param {Array} items - 记录列表
   * @returns {Object} {success: boolean, error?: string}
   */
  saveAll(items) {
    try {
      return storageService.save(this.storageKey, items)
    } catch (error) {
      errorHandler.handleSilent(error, `${this.storageKey}:saveAll`)
      return { success: false, error: error.message }
    }
  }

  /**
   * 根据ID查找记录
   * @param {string} id - 记录ID
   * @returns {Object|null}
   */
  findById(id) {
    try {
      const items = this.getAll()
      return items.find(item => item.id === id) || null
    } catch (error) {
      errorHandler.handleSilent(error, `${this.storageKey}:findById`)
      return null
    }
  }

  /**
   * 根据条件查找记录
   * @param {Function} predicate - 判断函数
   * @returns {Array}
   */
  findWhere(predicate) {
    try {
      const items = this.getAll()
      return items.filter(predicate)
    } catch (error) {
      errorHandler.handleSilent(error, `${this.storageKey}:findWhere`)
      return []
    }
  }

  /**
   * 创建记录
   * @param {Object} data - 记录数据
   * @param {Function} idGenerator - ID生成函数
   * @param {Function} validator - 验证函数（可选）
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  create(data, idGenerator, validator) {
    try {
      // 验证
      if (validator) {
        const validation = validator(data)
        if (!validation.valid) {
          return {
            success: false,
            error: validation.errors[0].message,
            errors: validation.errors
          }
        }
      }

      // 生成新记录
      const now = Date.now()
      const newItem = {
        id: idGenerator(),
        ...data,
        createTime: now,
        updateTime: now
      }

      // 保存
      const items = this.getAll()
      items.push(newItem)

      const result = this.saveAll(items)
      if (!result.success) {
        return result
      }

      return {
        success: true,
        data: newItem
      }
    } catch (error) {
      errorHandler.handleSilent(error, `${this.storageKey}:create`)
      return {
        success: false,
        error: error.message || '创建失败'
      }
    }
  }

  /**
   * 更新记录
   * @param {string} id - 记录ID
   * @param {Object} updates - 更新的字段
   * @param {Function} validator - 验证函数（可选）
   * @returns {Object} {success: boolean, data?: Object, error?: string}
   */
  update(id, updates, validator) {
    try {
      const items = this.getAll()
      const index = items.findIndex(item => item.id === id)

      if (index === -1) {
        return {
          success: false,
          error: '记录不存在'
        }
      }

      // 合并更新
      const updatedItem = {
        ...items[index],
        ...updates,
        updateTime: Date.now()
      }

      // 验证
      if (validator) {
        const validation = validator(updatedItem)
        if (!validation.valid) {
          return {
            success: false,
            error: validation.errors[0].message,
            errors: validation.errors
          }
        }
      }

      items[index] = updatedItem

      const result = this.saveAll(items)
      if (!result.success) {
        return result
      }

      return {
        success: true,
        data: updatedItem
      }
    } catch (error) {
      errorHandler.handleSilent(error, `${this.storageKey}:update`)
      return {
        success: false,
        error: error.message || '更新失败'
      }
    }
  }

  /**
   * 删除记录
   * @param {string} id - 记录ID
   * @returns {Object} {success: boolean, error?: string}
   */
  delete(id) {
    try {
      const items = this.getAll()
      const index = items.findIndex(item => item.id === id)

      if (index === -1) {
        return {
          success: false,
          error: '记录不存在'
        }
      }

      items.splice(index, 1)

      const result = this.saveAll(items)
      if (!result.success) {
        return result
      }

      return { success: true }
    } catch (error) {
      errorHandler.handleSilent(error, `${this.storageKey}:delete`)
      return {
        success: false,
        error: error.message || '删除失败'
      }
    }
  }

  /**
   * 批量删除
   * @param {Array<string>} ids - 记录ID列表
   * @returns {Object} {success: boolean, deleted: number, failed: Array}
   */
  bulkDelete(ids) {
    try {
      const items = this.getAll()
      const failed = []
      let deleted = 0

      const idsSet = new Set(ids)
      const remainingItems = items.filter(item => {
        if (idsSet.has(item.id)) {
          deleted++
          return false
        }
        return true
      })

      const result = this.saveAll(remainingItems)
      if (!result.success) {
        return {
          success: false,
          error: result.error
        }
      }

      return {
        success: true,
        deleted,
        failed
      }
    } catch (error) {
      errorHandler.handleSilent(error, `${this.storageKey}:bulkDelete`)
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * 获取记录数量
   * @returns {number}
   */
  count() {
    return this.getAll().length
  }

  /**
   * 清空所有记录
   * @returns {Object} {success: boolean, error?: string}
   */
  clear() {
    return this.saveAll([])
  }
}

module.exports = BaseService
