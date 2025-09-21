import { defineStore } from 'pinia'
import { ref } from 'vue'
import { dashboardAPI } from '@/api/dashboard'

export const useDashboardStore = defineStore('dashboard', () => {
  const overviewData = ref({})
  const historyStats = ref([])
  const loading = ref(false)

  // 获取概览数据
  const getOverview = async () => {
    try {
      loading.value = true
      const response = await dashboardAPI.getOverview()
      
      if (response.success) {
        overviewData.value = response.data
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

  // 获取历史统计数据
  const getHistoryStats = async (params = {}) => {
    try {
      loading.value = true
      const response = await dashboardAPI.getHistoryStats(params)
      
      if (response.success) {
        historyStats.value = response.data.stats || []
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

  return {
    overviewData,
    historyStats,
    loading,
    getOverview,
    getHistoryStats
  }
})
