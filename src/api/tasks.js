/**
 * 任务管理相关API
 */
import api from './index'

export const tasksAPI = {
  // 获取任务列表
  getTaskList(params = {}) {
    return api.get('/admin/tasks', { params })
  },

  // 获取任务详情
  getTaskDetail(taskId) {
    return api.get(`/admin/tasks/${taskId}`)
  },

  // 删除任务
  deleteTask(taskId) {
    return api.delete(`/admin/tasks/${taskId}`)
  }
}
