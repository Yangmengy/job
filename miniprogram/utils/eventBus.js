// utils/eventBus.js - 事件总线（解决循环依赖）

/**
 * 事件总线
 * 用于解耦服务间的依赖关系
 */
class EventBus {
  constructor() {
    this.events = new Map()
  }

  /**
   * 订阅事件
   * @param {string} event - 事件名
   * @param {Function} handler - 处理函数
   * @returns {Function} 取消订阅的函数
   */
  on(event, handler) {
    if (!this.events.has(event)) {
      this.events.set(event, [])
    }
    
    const handlers = this.events.get(event)
    handlers.push(handler)
    
    // 返回取消订阅函数
    return () => {
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  /**
   * 只订阅一次
   * @param {string} event - 事件名
   * @param {Function} handler - 处理函数
   */
  once(event, handler) {
    const wrappedHandler = (...args) => {
      handler(...args)
      this.off(event, wrappedHandler)
    }
    this.on(event, wrappedHandler)
  }

  /**
   * 取消订阅
   * @param {string} event - 事件名
   * @param {Function} handler - 处理函数（可选，不传则取消所有）
   */
  off(event, handler) {
    if (!this.events.has(event)) {
      return
    }

    if (!handler) {
      // 取消该事件的所有订阅
      this.events.delete(event)
      return
    }

    const handlers = this.events.get(event)
    const index = handlers.indexOf(handler)
    if (index > -1) {
      handlers.splice(index, 1)
    }

    // 如果没有处理函数了，删除该事件
    if (handlers.length === 0) {
      this.events.delete(event)
    }
  }

  /**
   * 触发事件
   * @param {string} event - 事件名
   * @param {*} data - 事件数据
   */
  emit(event, data) {
    if (!this.events.has(event)) {
      return
    }

    const handlers = this.events.get(event)
    
    // 复制一份，避免在执行过程中被修改
    const handlersCopy = [...handlers]
    
    handlersCopy.forEach(handler => {
      try {
        handler(data)
      } catch (error) {
        console.error(`事件处理器执行失败 [${event}]:`, error)
      }
    })
  }

  /**
   * 清空所有事件
   */
  clear() {
    this.events.clear()
  }

  /**
   * 获取事件数量
   */
  getEventCount() {
    return this.events.size
  }

  /**
   * 获取某个事件的处理器数量
   */
  getHandlerCount(event) {
    return this.events.has(event) ? this.events.get(event).length : 0
  }
}

// 创建单例
const eventBus = new EventBus()

// 定义事件常量
const EVENTS = {
  // 岗位相关
  JOB_CREATED: 'job:created',
  JOB_UPDATED: 'job:updated',
  JOB_DELETED: 'job:deleted',
  JOB_STATUS_CHANGED: 'job:statusChanged',
  
  // 面试相关
  INTERVIEW_CREATED: 'interview:created',
  INTERVIEW_UPDATED: 'interview:updated',
  INTERVIEW_DELETED: 'interview:deleted',
  
  // 打卡相关
  CHECKIN_CREATED: 'checkin:created',
  
  // 笔记相关
  NOTE_CREATED: 'note:created',
  NOTE_UPDATED: 'note:updated',
  NOTE_DELETED: 'note:deleted',
  
  // 系统相关
  STORAGE_WARNING: 'storage:warning',
  STORAGE_CRITICAL: 'storage:critical',
  DATA_BACKUP_SUCCESS: 'data:backupSuccess',
  DATA_BACKUP_FAILED: 'data:backupFailed'
}

module.exports = {
  eventBus,
  EVENTS
}
