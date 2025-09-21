import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authAPI } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('admin_token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('admin_userInfo') || '{}'))
  
  // 登录
  const login = async (loginData) => {
    try {
      const response = await authAPI.login(loginData)
      
      if (response.success) {
        const { admin, token: authToken } = response.data
        
        token.value = authToken
        userInfo.value = admin
        
        localStorage.setItem('admin_token', authToken)
        localStorage.setItem('admin_userInfo', JSON.stringify(admin))
        
        return { success: true, data: admin }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }
  
  // 登出
  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error('登出请求失败:', error)
    } finally {
      token.value = ''
      userInfo.value = {}
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_userInfo')
    }
  }
  
  // 获取用户信息
  const getUserInfo = async () => {
    try {
      const response = await authAPI.getProfile()
      
      if (response.success) {
        userInfo.value = response.data
        localStorage.setItem('admin_userInfo', JSON.stringify(response.data))
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }
  
  return {
    token,
    userInfo,
    login,
    logout,
    getUserInfo
  }
})
