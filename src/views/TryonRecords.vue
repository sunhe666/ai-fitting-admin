<template>
  <div class="tryon-records-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>试衣记录管理</span>
          <el-button @click="handleRefresh">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="用户ID">
          <el-input
            v-model="searchForm.user_id"
            placeholder="用户ID"
            clearable
            style="width: 120px"
          />
        </el-form-item>
        <el-form-item label="任务状态">
          <el-select v-model="searchForm.status" clearable placeholder="选择状态" style="width: 120px">
            <el-option label="等待中" value="PENDING" />
            <el-option label="预处理" value="PRE-PROCESSING" />
            <el-option label="处理中" value="RUNNING" />
            <el-option label="后处理" value="POST-PROCESSING" />
            <el-option label="成功" value="SUCCEEDED" />
            <el-option label="失败" value="FAILED" />
          </el-select>
        </el-form-item>
        <el-form-item label="试衣模式">
          <el-select v-model="searchForm.mode" clearable placeholder="选择模式" style="width: 120px">
            <el-option label="上装" value="top" />
            <el-option label="下装" value="bottom" />
            <el-option label="套装" value="outfit" />
            <el-option label="连衣裙" value="dress" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 任务列表 -->
      <el-table
        :data="taskList"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="task_id" label="任务ID" width="200" show-overflow-tooltip />
        <el-table-column label="用户" width="120">
          <template #default="{ row }">
            {{ row.user?.nickname || '未知用户' }}
          </template>
        </el-table-column>
        <el-table-column prop="tryon_mode" label="试衣模式" width="100">
          <template #default="{ row }">
            <el-tag :type="getModeColor(row.tryon_mode)" size="small">
              {{ getModeText(row.tryon_mode) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="task_status" label="任务状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.task_status)" size="small">
              {{ getStatusText(row.task_status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="图片预览" width="200">
          <template #default="{ row }">
            <div class="image-preview">
              <el-image
                v-if="row.person_image_url"
                :src="row.person_image_url"
                :preview-src-list="getImageList(row)"
                style="width: 40px; height: 40px; margin-right: 5px"
                fit="cover"
              >
                <template #error>
                  <div class="image-slot">
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
              <el-image
                v-if="row.result_image_url"
                :src="row.result_image_url"
                :preview-src-list="getImageList(row)"
                style="width: 40px; height: 40px"
                fit="cover"
              >
                <template #error>
                  <div class="image-slot">
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
              <span v-if="!row.result_image_url" class="no-result">暂无结果</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="submit_time" label="提交时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.submit_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="end_time" label="完成时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.end_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleView(row)"
            >
              详情
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.limit"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        style="margin-top: 20px; text-align: right"
      />
    </el-card>

    <!-- 任务详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="任务详情"
      width="800px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="任务ID" span="2">{{ taskDetail.task_id }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ taskDetail.user?.nickname || '未知用户' }}</el-descriptions-item>
        <el-descriptions-item label="试衣模式">
          <el-tag :type="getModeColor(taskDetail.tryon_mode)" size="small">
            {{ getModeText(taskDetail.tryon_mode) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="任务状态">
          <el-tag :type="getStatusColor(taskDetail.task_status)" size="small">
            {{ getStatusText(taskDetail.task_status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="分辨率">{{ taskDetail.resolution === -1 ? '原图' : taskDetail.resolution }}</el-descriptions-item>
        <el-descriptions-item label="人脸还原">{{ taskDetail.restore_face ? '是' : '否' }}</el-descriptions-item>
        <el-descriptions-item label="图片数量">{{ taskDetail.image_count || 0 }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ formatDateTime(taskDetail.submit_time) }}</el-descriptions-item>
        <el-descriptions-item label="调度时间">{{ formatDateTime(taskDetail.scheduled_time) }}</el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ formatDateTime(taskDetail.start_time) }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ formatDateTime(taskDetail.end_time) }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(taskDetail.created_at) }}</el-descriptions-item>
        <el-descriptions-item label="请求ID" span="2">{{ taskDetail.request_id || '-' }}</el-descriptions-item>
        <el-descriptions-item label="错误码">{{ taskDetail.error_code || '-' }}</el-descriptions-item>
        <el-descriptions-item label="错误信息">{{ taskDetail.error_message || '-' }}</el-descriptions-item>
      </el-descriptions>

      <!-- 图片展示 -->
      <div style="margin-top: 20px">
        <h4>相关图片</h4>
        <el-row :gutter="20">
          <el-col :span="8" v-if="taskDetail.person_image_url">
            <div class="image-item">
              <h5>模特图片</h5>
              <el-image
                :src="taskDetail.person_image_url"
                :preview-src-list="[taskDetail.person_image_url]"
                style="width: 100%; height: 200px"
                fit="cover"
              />
            </div>
          </el-col>
          <el-col :span="8" v-if="taskDetail.top_garment_url">
            <div class="image-item">
              <h5>上装图片</h5>
              <el-image
                :src="taskDetail.top_garment_url"
                :preview-src-list="[taskDetail.top_garment_url]"
                style="width: 100%; height: 200px"
                fit="cover"
              />
            </div>
          </el-col>
          <el-col :span="8" v-if="taskDetail.bottom_garment_url">
            <div class="image-item">
              <h5>下装图片</h5>
              <el-image
                :src="taskDetail.bottom_garment_url"
                :preview-src-list="[taskDetail.bottom_garment_url]"
                style="width: 100%; height: 200px"
                fit="cover"
              />
            </div>
          </el-col>
          <el-col :span="8" v-if="taskDetail.result_image_url">
            <div class="image-item">
              <h5>结果图片</h5>
              <el-image
                :src="taskDetail.result_image_url"
                :preview-src-list="[taskDetail.result_image_url]"
                style="width: 100%; height: 200px"
                fit="cover"
              />
            </div>
          </el-col>
        </el-row>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Picture } from '@element-plus/icons-vue'
import { useTasksStore } from '@/stores/tasks'
import { storeToRefs } from 'pinia'

// Store
const tasksStore = useTasksStore()

// 响应式数据
const { taskList, pagination, loading } = storeToRefs(tasksStore)
const taskDetail = ref({})
const detailVisible = ref(false)
const dateRange = ref([])

// 搜索表单
const searchForm = reactive({
  user_id: '',
  status: '',
  mode: ''
})

// 方法
const getTaskList = async () => {
  const params = {
    page: pagination.value.page,
    limit: pagination.value.limit,
    ...searchForm
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    params.start_date = dateRange.value[0]
    params.end_date = dateRange.value[1]
  }
  
  const result = await tasksStore.getTaskList(params)
  if (!result.success) {
    ElMessage.error(result.message || '获取任务列表失败')
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  getTaskList()
}

const handleReset = () => {
  Object.assign(searchForm, {
    user_id: '',
    status: '',
    mode: ''
  })
  dateRange.value = []
  pagination.value.page = 1
  getTaskList()
}

const handleRefresh = () => {
  getTaskList()
}

const handleSizeChange = (size) => {
  pagination.value.limit = size
  pagination.value.page = 1
  getTaskList()
}

const handleCurrentChange = (page) => {
  pagination.value.page = page
  getTaskList()
}

const handleView = async (row) => {
  try {
    const result = await tasksStore.getTaskDetail(row.task_id)
    
    if (result.success) {
      taskDetail.value = result.data
      detailVisible.value = true
    } else {
      ElMessage.error(result.message || '获取任务详情失败')
    }
  } catch (error) {
    ElMessage.error('获取任务详情失败')
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除任务 "${row.task_id}" 吗？此操作不可恢复！`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await tasksStore.deleteTask(row.task_id)
    
    if (result.success) {
      ElMessage.success('删除成功')
      getTaskList()
    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`删除失败: ${error.message}`)
    }
  }
}

// 工具方法
const getModeText = (mode) => {
  const texts = {
    'top': '上装',
    'bottom': '下装',
    'outfit': '套装',
    'dress': '连衣裙'
  }
  return texts[mode] || mode
}

const getModeColor = (mode) => {
  const colors = {
    'top': 'primary',
    'bottom': 'success',
    'outfit': 'info',
    'dress': 'warning'
  }
  return colors[mode] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'PENDING': '等待中',
    'PRE-PROCESSING': '预处理',
    'RUNNING': '处理中',
    'POST-PROCESSING': '后处理',
    'SUCCEEDED': '成功',
    'FAILED': '失败'
  }
  return texts[status] || status
}

const getStatusColor = (status) => {
  const colors = {
    'PENDING': 'info',
    'PRE-PROCESSING': 'info',
    'RUNNING': 'warning',
    'POST-PROCESSING': 'warning',
    'SUCCEEDED': 'success',
    'FAILED': 'danger'
  }
  return colors[status] || 'info'
}

const getImageList = (row) => {
  const images = []
  if (row.person_image_url) images.push(row.person_image_url)
  if (row.top_garment_url) images.push(row.top_garment_url)
  if (row.bottom_garment_url) images.push(row.bottom_garment_url)
  if (row.result_image_url) images.push(row.result_image_url)
  return images
}

const formatDateTime = (datetime) => {
  if (!datetime) return '-'
  return new Date(datetime).toLocaleString('zh-CN')
}

// 生命周期
onMounted(() => {
  getTaskList()
})
</script>

<style scoped>
.tryon-records-page {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.image-preview {
  display: flex;
  align-items: center;
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
}

.no-result {
  color: #999;
  font-size: 12px;
}

.image-item {
  text-align: center;
}

.image-item h5 {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 14px;
}
</style>