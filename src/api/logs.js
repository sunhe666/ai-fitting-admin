/**
 * 操作日志相关API
 */
import api from './index'

export const logsAPI = {
  // 获取操作日志
  getLogList(params = {}) {
    return api.get('/admin/logs', { params })
  }
}
