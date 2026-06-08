// utils/cacheService.js - 缓存服务（性能优化）

/**
 * 缓存服务
 * 用于缓存频繁访问的数据，减少存储读取次数
 */
class CacheService {
  constructor() {
    this.cache = new Map()
    this.defaultTTL = 5 * 60 * 1000 // 默认5分钟过期
  }

  /**
   * 生成缓存键
   * @param {string} namespace - 命名空间
   * @param {string} key - 键名
   * @returns {string}
   */
  _getCacheKey(namespace, key) {
    return `${namespace}:${key}`
  }

  /**
   * 获取缓存
   * @param {string} namespace - 命名空间
   * @param {string} key - 键名
   * @returns {*} 缓存的数据，不存在或已过期返回null
   */
  get(namespace, key) {
    const cacheKey = this._getCacheKey(namespace, key)
    const item = this.cache.get(cacheKey)

    if (!item) {
      return null
    }

    // 检查是否过期
    if (item.expireAt && Date.now() > item.expireAt) {
      this.cache.delete(cacheKey)
      return null
    }

    // 更新访问时间
    item.lastAccessAt = Date.now()
    item.accessCount++

    return item.data
  }

  /**
   * 设置缓存
   * @param {string} namespace - 命名空间
   * @param {string} key - 键名
   * @param {*} data - 要缓存的数据
   * @param {number} ttl - 过期时间（毫秒），0表示永不过期
   */
  set(namespace, key, data, ttl = null) {
    const cacheKey = this._getCacheKey(namespace, key)
    const actualTTL = ttl === null ? this.defaultTTL : ttl

    this.cache.set(cacheKey, {
      data,
      createdAt: Date.now(),
      lastAccessAt: Date.now(),
      expireAt: actualTTL > 0 ? Date.now() + actualTTL : 0,
      accessCount: 0
    })

    // 定期清理
    this._scheduleCleanup()
  }

  /**
   * 删除缓存
   * @param {string} namespace - 命名空间
   * @param {string} key - 键名
   */
  delete(namespace, key) {
    const cacheKey = this._getCacheKey(namespace, key)
    this.cache.delete(cacheKey)
  }

  /**
   * 清空命名空间下的所有缓存
   * @param {string} namespace - 命名空间
   */
  invalidate(namespace) {
    const prefix = `${namespace}:`
    const keysToDelete = []

    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        keysToDelete.push(key)
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key))
  }

  /**
   * 清空所有缓存
   */
  clear() {
    this.cache.clear()
  }

  /**
   * 获取或设置缓存（如果不存在则调用函数获取）
   * @param {string} namespace - 命名空间
   * @param {string} key - 键名
   * @param {Function} fn - 获取数据的函数
   * @param {number} ttl - 过期时间
   * @returns {*}
   */
  getOrSet(namespace, key, fn, ttl = null) {
    const cached = this.get(namespace, key)
    
    if (cached !== null) {
      return cached
    }

    const data = fn()
    this.set(namespace, key, data, ttl)
    
    return data
  }

  /**
   * 获取缓存统计信息
   * @returns {Object}
   */
  getStats() {
    const stats = {
      total: this.cache.size,
      byNamespace: {},
      totalSize: 0
    }

    for (const [key, item] of this.cache.entries()) {
      const namespace = key.split(':')[0]
      
      if (!stats.byNamespace[namespace]) {
        stats.byNamespace[namespace] = {
          count: 0,
          totalAccessCount: 0
        }
      }

      stats.byNamespace[namespace].count++
      stats.byNamespace[namespace].totalAccessCount += item.accessCount

      // 估算大小
      try {
        const size = JSON.stringify(item.data).length
        stats.totalSize += size
      } catch (e) {
        // 忽略无法序列化的数据
      }
    }

    return stats
  }

  /**
   * 清理过期缓存
   */
  _cleanup() {
    const now = Date.now()
    const keysToDelete = []

    for (const [key, item] of this.cache.entries()) {
      if (item.expireAt > 0 && now > item.expireAt) {
        keysToDelete.push(key)
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key))

    if (keysToDelete.length > 0) {
      console.log(`缓存清理：删除了${keysToDelete.length}个过期项`)
    }
  }

  /**
   * 安排清理任务
   */
  _scheduleCleanup() {
    if (this._cleanupTimer) {
      return
    }

    // 每分钟清理一次
    this._cleanupTimer = setInterval(() => {
      this._cleanup()
    }, 60 * 1000)
  }

  /**
   * 停止清理任务
   */
  stopCleanup() {
    if (this._cleanupTimer) {
      clearInterval(this._cleanupTimer)
      this._cleanupTimer = null
    }
  }

  /**
   * 获取缓存项详情（用于调试）
   * @param {string} namespace - 命名空间
   * @param {string} key - 键名
   * @returns {Object|null}
   */
  getItemInfo(namespace, key) {
    const cacheKey = this._getCacheKey(namespace, key)
    const item = this.cache.get(cacheKey)

    if (!item) {
      return null
    }

    return {
      createdAt: new Date(item.createdAt),
      lastAccessAt: new Date(item.lastAccessAt),
      expireAt: item.expireAt > 0 ? new Date(item.expireAt) : null,
      accessCount: item.accessCount,
      isExpired: item.expireAt > 0 && Date.now() > item.expireAt
    }
  }
}

// 创建单例
const cacheService = new CacheService()

// 缓存命名空间常量
const CACHE_NAMESPACES = {
  JOBS: 'jobs',
  INTERVIEWS: 'interviews',
  CHECK_INS: 'checkIns',
  NOTES: 'notes',
  STATISTICS: 'statistics',
  SETTINGS: 'settings'
}

module.exports = {
  cacheService,
  CACHE_NAMESPACES
}
