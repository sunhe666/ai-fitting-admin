/**
 * 环境变量管理相关API
 */
import api from './index'

export const envAPI = {
  // 获取环境变量配置列表
  getEnvConfigs(params = {}) {
    return api.get('/admin/env/configs', { params })
  },

  // 获取单个环境变量配置
  getEnvConfig(key) {
    return api.get(`/admin/env/configs/${key}`)
  },

  // 更新环境变量配置
  updateEnvConfig(key, data) {
    return api.put(`/admin/env/configs/${key}`, data)
  },

  // 批量更新环境变量配置
  batchUpdateEnvConfigs(data) {
    return api.put('/admin/env/configs', data)
  },

  // 重置配置为默认值
  resetEnvConfig(key) {
    return api.post(`/admin/env/configs/${key}/reset`)
  },

  // 获取变更历史
  getChangeHistory(params = {}) {
    return api.get('/admin/env/history', { params })
  },

  // 从.env文件导入配置
  importFromEnvFile() {
    return api.post('/admin/env/import')
  },

  // 获取配置分类列表
  getCategories() {
    return api.get('/admin/env/categories')
  },

  // 生成.env文件
  generateEnvFile() {
    return api.post('/admin/env/generate')
  }
}
