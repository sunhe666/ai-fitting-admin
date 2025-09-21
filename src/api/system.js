/**
 * 系统管理相关API
 */
import api from './index'

export const systemAPI = {
  // 生成统计数据
  generateStats(data) {
    return api.post('/admin/system/generate-stats', data)
  },

  // 清理过期数据
  cleanupData(data) {
    return api.post('/admin/system/cleanup', data)
  }
}
