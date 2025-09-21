/**
 * 仪表盘相关API
 */
import api from './index'

export const dashboardAPI = {
  // 获取概览数据
  getOverview() {
    return api.get('/admin/dashboard/overview')
  },

  // 获取历史统计数据
  getHistoryStats(params = {}) {
    return api.get('/admin/dashboard/history', { params })
  }
}
