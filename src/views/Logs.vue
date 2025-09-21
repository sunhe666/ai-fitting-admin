<template>
  <div class="logs-page">
    <el-card>
      <template #header>
        <span>操作日志</span>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="管理员">
          <el-input
            v-model="searchForm.admin_username"
            placeholder="管理员用户名"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="操作类型">
          <el-select v-model="searchForm.action" clearable placeholder="选择操作类型" style="width: 150px">
            <el-option label="登录成功" value="LOGIN_SUCCESS" />
            <el-option label="登录失败" value="LOGIN_FAILED" />
            <el-option label="登出" value="LOGOUT" />
            <el-option label="创建管理员" value="CREATE_ADMIN" />
            <el-option label="更新管理员" value="UPDATE_ADMIN" />
            <el-option label="删除管理员" value="DELETE_ADMIN" />
            <el-option label="查看用户" value="VIEW_USERS" />
            <el-option label="更新用户状态" value="UPDATE_USER_STATUS" />
            <el-option label="查看任务" value="VIEW_TASKS" />
            <el-option label="删除任务" value="DELETE_TASK" />
          </el-select>
        </el-form-item>
        <el-form-item label="资源类型">
          <el-select v-model="searchForm.resource" clearable placeholder="选择资源类型" style="width: 120px">
            <el-option label="认证" value="auth" />
            <el-option label="用户" value="users" />
            <el-option label="任务" value="tasks" />
            <el-option label="管理员" value="admins" />
            <el-option label="系统" value="system" />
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

      <!-- 日志列表 -->
      <el-table
        :data="logList"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="admin_username" label="管理员" width="120" />
        <el-table-column prop="action" label="操作类型" width="150">
          <template #default="{ row }">
            <el-tag
              :type="getActionType(row.action)"
              size="small"
            >
              {{ getActionText(row.action) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="resource" label="资源" width="100">
          <template #default="{ row }">
            <el-tag type="info" size="small">
              {{ row.resource || '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ip_address" label="IP地址" width="130" />
        <el-table-column prop="response_status" label="状态码" width="80">
          <template #default="{ row }">
            <el-tag
              :type="row.response_status >= 200 && row.response_status < 300 ? 'success' : 'danger'"
              size="small"
            >
              {{ row.response_status || '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="response_message" label="响应消息" min-width="200" show-overflow-tooltip />
        <el-table-column prop="processing_time" label="处理时间" width="100">
          <template #default="{ row }">
            {{ row.processing_time ? row.processing_time + 'ms' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="操作时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleView(row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.limit"
        :page-sizes="[20, 50, 100, 200]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        style="margin-top: 20px; text-align: right"
      />
    </el-card>

    <!-- 日志详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="操作日志详情"
      width="800px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="日志ID">{{ logDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="管理员">{{ logDetail.admin_username }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">
          <el-tag :type="getActionType(logDetail.action)" size="small">
            {{ getActionText(logDetail.action) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="资源类型">
          <el-tag type="info" size="small">{{ logDetail.resource || '-' }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="资源ID">{{ logDetail.resource_id || '-' }}</el-descriptions-item>
        <el-descriptions-item label="请求方法">{{ logDetail.method || '-' }}</el-descriptions-item>
        <el-descriptions-item label="请求URL" span="2">{{ logDetail.url || '-' }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ logDetail.ip_address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态码">
          <el-tag
            :type="logDetail.response_status >= 200 && logDetail.response_status < 300 ? 'success' : 'danger'"
            size="small"
          >
            {{ logDetail.response_status || '-' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理时间">
          {{ logDetail.processing_time ? logDetail.processing_time + 'ms' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="操作时间">{{ formatDateTime(logDetail.created_at) }}</el-descriptions-item>
        <el-descriptions-item label="响应消息" span="2">{{ logDetail.response_message || '-' }}</el-descriptions-item>
      </el-descriptions>

      <!-- 请求数据 -->
      <div v-if="logDetail.request_data" style="margin-top: 20px">
        <h4>请求数据</h4>
        <el-input
          :model-value="JSON.stringify(logDetail.request_data, null, 2)"
          type="textarea"
          :rows="6"
          readonly
        />
      </div>

      <!-- User Agent -->
      <div v-if="logDetail.user_agent" style="margin-top: 20px">
        <h4>User Agent</h4>
        <el-input
          :model-value="logDetail.user_agent"
          type="textarea"
          :rows="3"
          readonly
        />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { logsAPI } from '@/api/logs'

// 响应式数据
const loading = ref(false)
const logList = ref([])
const logDetail = ref({})
const detailVisible = ref(false)
const dateRange = ref([])

const pagination = reactive({
  total: 0,
  page: 1,
  limit: 50,
  pages: 0
})

// 搜索表单
const searchForm = reactive({
  admin_username: '',
  action: '',
  resource: ''
})

// 方法
const getLogList = async () => {
  try {
    loading.value = true
    const params = {
      page: pagination.page,
      limit: pagination.limit,
      ...searchForm
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.start_date = dateRange.value[0]
      params.end_date = dateRange.value[1]
    }
    
    const response = await logsAPI.getLogList(params)
    
    if (response.success) {
      logList.value = response.data.logs
      Object.assign(pagination, response.data.pagination)
    }
  } catch (error) {
    ElMessage.error(error.message || '获取日志列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  getLogList()
}

const handleReset = () => {
  Object.assign(searchForm, {
    admin_username: '',
    action: '',
    resource: ''
  })
  dateRange.value = []
  pagination.page = 1
  getLogList()
}

const handleSizeChange = (size) => {
  pagination.limit = size
  pagination.page = 1
  getLogList()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  getLogList()
}

const handleView = (row) => {
  logDetail.value = row
  detailVisible.value = true
}

// 工具方法
const getActionType = (action) => {
  if (action?.includes('LOGIN_SUCCESS') || action?.includes('CREATE') || action?.includes('UPDATE')) {
    return 'success'
  } else if (action?.includes('DELETE') || action?.includes('LOGIN_FAILED')) {
    return 'danger'
  } else if (action?.includes('VIEW')) {
    return 'info'
  } else {
    return 'warning'
  }
}

const getActionText = (action) => {
  const actionTexts = {
    LOGIN_SUCCESS: '登录成功',
    LOGIN_FAILED: '登录失败',
    LOGOUT: '登出',
    CREATE_ADMIN: '创建管理员',
    UPDATE_ADMIN: '更新管理员',
    DELETE_ADMIN: '删除管理员',
    VIEW_USERS: '查看用户',
    UPDATE_USER_STATUS: '更新用户状态',
    VIEW_TASKS: '查看任务',
    DELETE_TASK: '删除任务',
    VIEW_DASHBOARD: '查看仪表盘',
    GENERATE_STATS: '生成统计',
    CLEANUP_DATA: '清理数据'
  }
  return actionTexts[action] || action
}

const formatDateTime = (datetime) => {
  if (!datetime) return '-'
  return new Date(datetime).toLocaleString('zh-CN')
}

// 生命周期
onMounted(() => {
  getLogList()
})
</script>

<style scoped>
.logs-page {
  padding: 20px;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 4px;
}
</style>
