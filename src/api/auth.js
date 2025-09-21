/**
 * 认证相关API
 */
import api from './index'

export const authAPI = {
  // 管理员登录
  login(data) {
    return api.post('/admin/auth/login', data)
  },

  // 获取当前管理员信息
  getProfile() {
    return api.get('/admin/auth/me')
  },

  // 管理员登出
  logout() {
    return api.post('/admin/auth/logout')
  }
}
