import { defineStore } from 'pinia'
import { ref } from 'vue'
import { envAPI } from '@/api/env'

export const useEnvStore = defineStore('env', () => {
  const configs = ref({})
  const categories = ref([])
  const changeHistory = ref([])
  const pagination = ref({
    total: 0,
    page: 1,
    limit: 50,
    pages: 0
  })
  const loading = ref(false)

  // 获取环境变量配置列表
  const getEnvConfigs = async (params = {}) => {
    try {
      loading.value = true
      const response = await envAPI.getEnvConfigs(params)
      
      if (response.success) {
        configs.value = response.data.configs || {}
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

  // 获取单个配置
  const getEnvConfig = async (key) => {
    try {
      const response = await envAPI.getEnvConfig(key)
      
      if (response.success) {
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  // 更新环境变量配置
  const updateEnvConfig = async (key, configValue, changeReason = '') => {
    try {
      const response = await envAPI.updateEnvConfig(key, {
        config_value: configValue,
        change_reason: changeReason
      })
      
      if (response.success) {
        // 更新本地配置
        await getEnvConfigs()
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  // 批量更新环境变量配置
  const batchUpdateEnvConfigs = async (updates, changeReason = '') => {
    try {
      loading.value = true
      const response = await envAPI.batchUpdateEnvConfigs({
        updates,
        change_reason: changeReason
      })
      
      if (response.success) {
        // 刷新配置列表
        await getEnvConfigs()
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

  // 重置配置为默认值
  const resetEnvConfig = async (key) => {
    try {
      const response = await envAPI.resetEnvConfig(key)
      
      if (response.success) {
        // 更新本地配置
        await getEnvConfigs()
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  // 获取变更历史
  const getChangeHistory = async (params = {}) => {
    try {
      loading.value = true
      const response = await envAPI.getChangeHistory(params)
      
      if (response.success) {
        changeHistory.value = response.data.history || []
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

  // 从.env文件导入配置
  const importFromEnvFile = async () => {
    try {
      loading.value = true
      const response = await envAPI.importFromEnvFile()
      
      if (response.success) {
        // 刷新配置列表
        await getEnvConfigs()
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

  // 获取配置分类列表
  const getCategories = async () => {
    try {
      const response = await envAPI.getCategories()
      
      if (response.success) {
        categories.value = response.data || []
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  // 生成.env文件
  const generateEnvFile = async () => {
    try {
      const response = await envAPI.generateEnvFile()
      
      if (response.success) {
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  return {
    configs,
    categories,
    changeHistory,
    pagination,
    loading,
    getEnvConfigs,
    getEnvConfig,
    updateEnvConfig,
    batchUpdateEnvConfigs,
    resetEnvConfig,
    getChangeHistory,
    importFromEnvFile,
    getCategories,
    generateEnvFile
  }
})
