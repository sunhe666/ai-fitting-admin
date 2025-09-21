import { defineStore } from 'pinia'
import { ref } from 'vue'
import { usersAPI } from '@/api/users'

export const useUsersStore = defineStore('users', () => {
  const userList = ref([])
  const userDetail = ref({})
  const pagination = ref({
    total: 0,
    page: 1,
    limit: 20,
    pages: 0
  })
  const loading = ref(false)

  // 获取用户列表
  const getUserList = async (params = {}) => {
    try {
      loading.value = true
      const response = await usersAPI.getUserList(params)
      
      if (response.success) {
        userList.value = response.data.users || []
        pagination.value = response.data.pagination || {}
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    } finally {
      loading.value = false
    }
  }

  // 获取用户详情
  const getUserDetail = async (id) => {
    try {
      loading.value = true
      const response = await usersAPI.getUserDetail(id)
      
      if (response.success) {
        userDetail.value = response.data
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    } finally {
      loading.value = false
    }
  }

  // 更新用户状态
  const updateUserStatus = async (id, status) => {
    try {
      const response = await usersAPI.updateUserStatus(id, status)
      
      if (response.success) {
        // 更新本地列表中的用户状态
        const userIndex = userList.value.findIndex(user => user.id === id)
        if (userIndex !== -1) {
          userList.value[userIndex].status = status
        }
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  return {
    userList,
    userDetail,
    pagination,
    loading,
    getUserList,
    getUserDetail,
    updateUserStatus
  }
})
