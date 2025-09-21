/**
 * 用户管理相关API
 */
import api from './index'

export const usersAPI = {
  // 获取用户列表
  getUserList(params = {}) {
    return api.get('/admin/users', { params })
  },

  // 获取用户详情
  getUserDetail(id) {
    return api.get(`/admin/users/${id}`)
  },

  // 更新用户状态
  updateUserStatus(id, status) {
    return api.put(`/admin/users/${id}/status`, { status })
  }
}
