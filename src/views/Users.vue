<template>
  <div class="users-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <el-button @click="handleRefresh">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="昵称/OpenID"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" clearable placeholder="选择状态" style="width: 100px">
            <el-option label="正常" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 用户列表 -->
      <el-table
        :data="userList"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="nickname" label="昵称" width="120">
          <template #default="{ row }">
            {{ row.nickname || '未设置' }}
          </template>
        </el-table-column>
        <el-table-column prop="avatar_url" label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :src="row.avatar_url" size="small">
              <el-icon><User /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="openid" label="OpenID" width="200" show-overflow-tooltip />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            {{ getGenderText(row.gender) }}
          </template>
        </el-table-column>
        <el-table-column prop="city" label="城市" width="100">
          <template #default="{ row }">
            {{ row.city || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="province" label="省份" width="100">
          <template #default="{ row }">
            {{ row.province || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="last_login_at" label="最后登录" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.last_login_at) }}
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="注册时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleView(row)"
            >
              查看
            </el-button>
            <el-button
              :type="row.status === 1 ? 'warning' : 'success'"
              size="small"
              @click="handleToggleStatus(row)"
              :loading="row.statusLoading"
            >
              {{ row.status === 1 ? '禁用' : '启用' }}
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

    <!-- 用户详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="用户详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="用户ID">{{ userDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ userDetail.nickname || '未设置' }}</el-descriptions-item>
        <el-descriptions-item label="OpenID" span="2">{{ userDetail.openid }}</el-descriptions-item>
        <el-descriptions-item label="UnionID" span="2">{{ userDetail.unionid || '未绑定' }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ getGenderText(userDetail.gender) }}</el-descriptions-item>
        <el-descriptions-item label="语言">{{ userDetail.language || '-' }}</el-descriptions-item>
        <el-descriptions-item label="城市">{{ userDetail.city || '-' }}</el-descriptions-item>
        <el-descriptions-item label="省份">{{ userDetail.province || '-' }}</el-descriptions-item>
        <el-descriptions-item label="国家">{{ userDetail.country || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="userDetail.status === 1 ? 'success' : 'danger'" size="small">
            {{ userDetail.status === 1 ? '正常' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ formatDateTime(userDetail.created_at) }}</el-descriptions-item>
        <el-descriptions-item label="最后登录">{{ formatDateTime(userDetail.last_login_at) }}</el-descriptions-item>
      </el-descriptions>

      <!-- 用户统计 -->
      <div v-if="userStats" style="margin-top: 20px">
        <h4>使用统计</h4>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-statistic title="总任务数" :value="userStats.total" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="成功任务" :value="userStats.successful" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="失败任务" :value="userStats.failed" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="进行中" :value="userStats.pending" />
          </el-col>
        </el-row>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { User, Refresh } from '@element-plus/icons-vue'
import { useUsersStore } from '@/stores/users'
import { storeToRefs } from 'pinia'

// Store
const usersStore = useUsersStore()

// 响应式数据
const { userList, pagination, loading } = storeToRefs(usersStore)
const userDetail = ref({})
const userStats = ref(null)
const detailVisible = ref(false)

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: null
})

// 方法
const getUserList = async () => {
  const params = {
    page: pagination.value.page,
    limit: pagination.value.limit,
    ...searchForm
  }
  
  const result = await usersStore.getUserList(params)
  if (!result.success) {
    ElMessage.error(result.message || '获取用户列表失败')
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  getUserList()
}

const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    status: null
  })
  pagination.value.page = 1
  getUserList()
}

const handleRefresh = () => {
  getUserList()
}

const handleSizeChange = (size) => {
  pagination.value.limit = size
  pagination.value.page = 1
  getUserList()
}

const handleCurrentChange = (page) => {
  pagination.value.page = page
  getUserList()
}

const handleView = async (row) => {
  try {
    const result = await usersStore.getUserDetail(row.id)
    
    if (result.success) {
      userDetail.value = result.data.user
      userStats.value = result.data.stats
      detailVisible.value = true
    } else {
      ElMessage.error(result.message || '获取用户详情失败')
    }
  } catch (error) {
    ElMessage.error('获取用户详情失败')
  }
}

const handleToggleStatus = async (row) => {
  try {
    const action = row.status === 1 ? '禁用' : '启用'
    const newStatus = row.status === 1 ? 0 : 1
    
    await ElMessageBox.confirm(
      `确定要${action}用户 "${row.nickname || row.openid}" 吗？`,
      `确认${action}`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    row.statusLoading = true
    const result = await usersStore.updateUserStatus(row.id, newStatus)
    
    if (result.success) {
      ElMessage.success(`${action}成功`)
    } else {
      ElMessage.error(result.message || `${action}失败`)
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`操作失败: ${error.message}`)
    }
  } finally {
    row.statusLoading = false
  }
}

// 工具方法
const getGenderText = (gender) => {
  const genderMap = {
    0: '未知',
    1: '男',
    2: '女'
  }
  return genderMap[gender] || '未知'
}

const formatDateTime = (datetime) => {
  if (!datetime) return '-'
  return new Date(datetime).toLocaleString('zh-CN')
}

// 生命周期
onMounted(() => {
  getUserList()
})
</script>

<style scoped>
.users-page {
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
</style>