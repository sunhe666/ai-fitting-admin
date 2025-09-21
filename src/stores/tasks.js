import { defineStore } from 'pinia'
import { ref } from 'vue'
import { tasksAPI } from '@/api/tasks'

export const useTasksStore = defineStore('tasks', () => {
  const taskList = ref([])
  const taskDetail = ref({})
  const pagination = ref({
    total: 0,
    page: 1,
    limit: 20,
    pages: 0
  })
  const loading = ref(false)

  // 获取任务列表
  const getTaskList = async (params = {}) => {
    try {
      loading.value = true
      const response = await tasksAPI.getTaskList(params)
      
      if (response.success) {
        taskList.value = response.data.tasks || []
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

  // 获取任务详情
  const getTaskDetail = async (taskId) => {
    try {
      loading.value = true
      const response = await tasksAPI.getTaskDetail(taskId)
      
      if (response.success) {
        taskDetail.value = response.data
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

  // 删除任务
  const deleteTask = async (taskId) => {
    try {
      const response = await tasksAPI.deleteTask(taskId)
      
      if (response.success) {
        // 从本地列表中移除已删除的任务
        const taskIndex = taskList.value.findIndex(task => task.task_id === taskId)
        if (taskIndex !== -1) {
          taskList.value.splice(taskIndex, 1)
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
    taskList,
    taskDetail,
    pagination,
    loading,
    getTaskList,
    getTaskDetail,
    deleteTask
  }
})
