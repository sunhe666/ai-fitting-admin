/**
 * 管理员管理相关API
 */
import api from './index'

export const adminsAPI = {
  // 获取管理员列表
  getAdminList(params = {}) {
    return api.get('/admin/admins', { params })
  },

  // 创建管理员
  createAdmin(data) {
    return api.post('/admin/admins', data)
  },

  // 获取管理员详情
  getAdminDetail(id) {
    return api.get(`/admin/admins/${id}`)
  },

  // 更新管理员信息
  updateAdmin(id, data) {
    return api.put(`/admin/admins/${id}`, data)
  },

  // 删除管理员
  deleteAdmin(id) {
    return api.delete(`/admin/admins/${id}`)
  }
}
