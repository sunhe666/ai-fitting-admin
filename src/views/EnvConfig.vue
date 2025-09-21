<template>
  <div class="env-config-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>环境变量配置</span>
          <div class="header-actions">
            <el-button @click="handleImport">
              <el-icon><Upload /></el-icon>
              从.env导入
            </el-button>
            <el-button @click="handleGenerate">
              <el-icon><Download /></el-icon>
              生成.env文件
            </el-button>
            <el-button @click="handleBatchEdit">
              <el-icon><Edit /></el-icon>
              批量编辑
            </el-button>
            <el-button @click="handleRefresh">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" clearable placeholder="选择分类" style="width: 150px">
            <el-option
              v-for="cat in categories"
              :key="cat.value"
              :label="cat.label"
              :value="cat.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="配置键名/描述"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.is_active" clearable placeholder="选择状态" style="width: 100px">
            <el-option label="启用" :value="true" />
            <el-option label="禁用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleSearchReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 配置列表 -->
      <div v-loading="loading">
        <div
          v-for="(categoryConfigs, categoryKey) in configs"
          :key="categoryKey"
          class="config-category"
        >
          <div class="category-header">
            <h3>{{ getCategoryName(categoryKey) }}</h3>
            <el-divider />
          </div>

          <el-table
            :data="categoryConfigs"
            style="width: 100%"
            class="config-table"
            :row-class-name="getRowClassName"
          >
            <el-table-column prop="config_key" label="配置键" width="220">
              <template #default="{ row }">
                <div class="config-key">
                  <span>{{ row.config_key }}</span>
                  <div class="config-tags">
                    <el-tag v-if="row.is_required" type="danger" size="small">
                      必需
                    </el-tag>
                    <el-tag v-if="row.is_sensitive" type="warning" size="small">
                      敏感
                    </el-tag>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" min-width="180">
              <template #default="{ row }">
                <div class="config-description">
                  <span>{{ row.description }}</span>
                  <el-tag :type="getTypeColor(row.config_type)" size="small" class="type-tag">
                    {{ getTypeText(row.config_type) }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="config_value" label="当前值" min-width="220">
              <template #default="{ row }">
                <div class="config-value">
                  <div class="value-content">
                    <span v-if="!row.config_value" class="empty-value">未设置</span>
                    <span v-else-if="row.is_sensitive" class="sensitive-value">{{ row.config_value }}</span>
                    <span v-else class="normal-value">{{ row.config_value }}</span>
                  </div>
                  <div class="value-actions">
                    <el-button
                      v-if="row.config_value && row.config_value !== '未设置'"
                      type="text"
                      size="small"
                      @click="handleCopy(row.config_value_masked || row.config_value)"
                      title="复制值"
                    >
                      <el-icon><CopyDocument /></el-icon>
                    </el-button>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="default_value" label="默认值" width="140">
              <template #default="{ row }">
                <span class="default-value">{{ row.default_value || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="updated_at" label="更新时间" width="140">
              <template #default="{ row }">
                <span class="update-time">{{ formatDateTime(row.updated_at) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="{ row }">
                <div class="action-buttons">
                  <el-button
                    type="primary"
                    size="small"
                    @click="handleEdit(row)"
                  >
                    编辑
                  </el-button>
                  <el-button
                    type="warning"
                    size="small"
                    @click="handleReset(row)"
                    :disabled="!row.default_value"
                  >
                    重置
                  </el-button>
                  <el-button
                    type="info"
                    size="small"
                    @click="handleHistory(row)"
                  >
                    历史
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-if="Object.keys(configs).length === 0" class="empty-state">
          <el-empty description="暂无配置数据" />
        </div>
      </div>
    </el-card>

    <!-- 编辑配置对话框 -->
    <el-dialog
      v-model="editVisible"
      :title="`编辑配置: ${editForm.config_key}`"
      width="600px"
      @close="handleEditClose"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="120px"
      >
        <el-form-item label="配置键">
          <el-input v-model="editForm.config_key" disabled />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="editForm.description" disabled />
        </el-form-item>
        <el-form-item label="类型">
          <el-tag :type="getTypeColor(editForm.config_type)" size="small">
            {{ getTypeText(editForm.config_type) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="当前值" prop="config_value">
          <el-input
            v-if="editForm.config_type !== 'json'"
            v-model="editForm.config_value"
            :type="editForm.is_sensitive ? 'password' : 'text'"
            :placeholder="editForm.default_value || '请输入配置值'"
            show-password
          />
          <el-input
            v-else
            v-model="editForm.config_value"
            type="textarea"
            :rows="4"
            :placeholder="editForm.default_value || '请输入JSON格式的配置值'"
          />
        </el-form-item>
        <el-form-item label="默认值">
          <el-input v-model="editForm.default_value" disabled />
        </el-form-item>
        <el-form-item label="变更原因" prop="change_reason">
          <el-input
            v-model="editForm.change_reason"
            type="textarea"
            :rows="2"
            placeholder="请输入变更原因（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 批量编辑对话框 -->
    <el-dialog
      v-model="batchEditVisible"
      title="批量编辑配置"
      width="800px"
      @close="handleBatchEditClose"
    >
      <el-form label-width="120px">
        <el-form-item label="变更原因">
          <el-input
            v-model="batchForm.change_reason"
            type="textarea"
            :rows="2"
            placeholder="请输入本次批量变更的原因"
          />
        </el-form-item>
      </el-form>

      <el-table
        :data="batchEditList"
        style="width: 100%"
        max-height="400px"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="config_key" label="配置键" width="180" />
        <el-table-column prop="description" label="描述" min-width="150" />
        <el-table-column label="当前值" width="200">
          <template #default="{ row }">
            <el-input
              v-model="row.new_value"
              :type="row.is_sensitive ? 'password' : 'text'"
              size="small"
              :placeholder="row.config_value || '未设置'"
              show-password
            />
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="batchEditVisible = false">取消</el-button>
        <el-button type="primary" @click="handleBatchSubmit" :loading="batchSubmitLoading">
          批量保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 变更历史对话框 -->
    <el-dialog
      v-model="historyVisible"
      :title="`变更历史: ${historyConfigKey}`"
      width="900px"
    >
      <el-table
        :data="changeHistory"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="change_type" label="变更类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getChangeTypeColor(row.change_type)" size="small">
              {{ getChangeTypeText(row.change_type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="old_value" label="旧值" width="150" show-overflow-tooltip />
        <el-table-column prop="new_value" label="新值" width="150" show-overflow-tooltip />
        <el-table-column prop="change_reason" label="变更原因" min-width="150" show-overflow-tooltip />
        <el-table-column prop="admin_username" label="操作人" width="100" />
        <el-table-column prop="ip_address" label="IP地址" width="130" />
        <el-table-column prop="created_at" label="变更时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.created_at) }}
          </template>
        </el-table-column>
      </el-table>

      <!-- 历史分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.limit"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleHistorySizeChange"
        @current-change="handleHistoryCurrentChange"
        style="margin-top: 20px; text-align: right"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Upload,
  Download,
  Edit,
  Refresh,
  CopyDocument
} from '@element-plus/icons-vue'
import { useEnvStore } from '@/stores/env'
import { storeToRefs } from 'pinia'

// Store
const envStore = useEnvStore()

// 响应式数据
const { configs, categories, changeHistory, pagination, loading } = storeToRefs(envStore)
const editVisible = ref(false)
const batchEditVisible = ref(false)
const historyVisible = ref(false)
const submitLoading = ref(false)
const batchSubmitLoading = ref(false)
const historyConfigKey = ref('')

// 搜索表单
const searchForm = reactive({
  category: '',
  keyword: '',
  is_active: null
})

// 编辑表单
const editFormRef = ref()
const editForm = reactive({
  config_key: '',
  config_value: '',
  config_type: '',
  description: '',
  default_value: '',
  is_required: false,
  is_sensitive: false,
  change_reason: ''
})

// 批量编辑表单
const batchForm = reactive({
  change_reason: ''
})
const batchEditList = ref([])

// 表单验证规则
const editRules = {
  config_value: [
    {
      validator: (rule, value, callback) => {
        if (editForm.is_required && (!value || value.trim() === '')) {
          callback(new Error('该配置项为必需项，不能为空'))
        } else if (editForm.config_type === 'number' && value && isNaN(Number(value))) {
          callback(new Error('必须是有效的数字'))
        } else if (editForm.config_type === 'boolean' && value && !['true', 'false', '1', '0'].includes(value.toLowerCase())) {
          callback(new Error('必须是布尔值 (true/false)'))
        } else if (editForm.config_type === 'json' && value) {
          try {
            JSON.parse(value)
            callback()
          } catch (e) {
            callback(new Error('必须是有效的JSON格式'))
          }
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 方法
const getEnvConfigs = async () => {
  const result = await envStore.getEnvConfigs(searchForm)
  if (!result.success) {
    ElMessage.error(result.message || '获取配置失败')
  }
}

const getCategories = async () => {
  const result = await envStore.getCategories()
  if (!result.success) {
    ElMessage.error(result.message || '获取分类失败')
  }
}

const handleSearch = () => {
  getEnvConfigs()
}

const handleSearchReset = () => {
  Object.assign(searchForm, {
    category: '',
    keyword: '',
    is_active: null
  })
  getEnvConfigs()
}

const handleRefresh = () => {
  getEnvConfigs()
}

const handleEdit = (row) => {
  Object.assign(editForm, {
    config_key: row.config_key,
    config_value: row.config_value === '***' ? '' : row.config_value,
    config_type: row.config_type,
    description: row.description,
    default_value: row.default_value,
    is_required: row.is_required,
    is_sensitive: row.is_sensitive,
    change_reason: ''
  })
  editVisible.value = true
}

const handleSubmit = async () => {
  try {
    await editFormRef.value.validate()
    
    submitLoading.value = true
    
    const result = await envStore.updateEnvConfig(
      editForm.config_key,
      editForm.config_value,
      editForm.change_reason
    )
    
    if (result.success) {
      ElMessage.success('配置更新成功')
      editVisible.value = false
    } else {
      ElMessage.error(result.message || '更新失败')
    }
  } catch (error) {
    if (error.message) {
      ElMessage.error(error.message)
    }
  } finally {
    submitLoading.value = false
  }
}

const handleEditClose = () => {
  editFormRef.value?.resetFields()
}

const handleReset = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要将 "${row.config_key}" 重置为默认值吗？`,
      '确认重置',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await envStore.resetEnvConfig(row.config_key)
    
    if (result.success) {
      ElMessage.success('重置成功')
    } else {
      ElMessage.error(result.message || '重置失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '重置失败')
    }
  }
}

const handleHistory = async (row) => {
  historyConfigKey.value = row.config_key
  const result = await envStore.getChangeHistory({
    config_key: row.config_key,
    page: 1,
    limit: 20
  })
  
  if (result.success) {
    historyVisible.value = true
  } else {
    ElMessage.error(result.message || '获取历史记录失败')
  }
}

const handleBatchEdit = () => {
  // 将所有配置转换为批量编辑列表
  batchEditList.value = []
  Object.values(configs.value).forEach(categoryConfigs => {
    categoryConfigs.forEach(config => {
      batchEditList.value.push({
        ...config,
        new_value: config.config_value === '***' ? '' : config.config_value
      })
    })
  })
  
  batchForm.change_reason = ''
  batchEditVisible.value = true
}

const handleBatchSubmit = async () => {
  try {
    // 获取选中的配置
    const selectedConfigs = batchEditList.value.filter(config => 
      config.new_value !== undefined && 
      config.new_value !== (config.config_value === '***' ? '' : config.config_value)
    )
    
    if (selectedConfigs.length === 0) {
      ElMessage.warning('没有配置需要更新')
      return
    }
    
    batchSubmitLoading.value = true
    
    const updates = selectedConfigs.map(config => ({
      config_key: config.config_key,
      config_value: config.new_value
    }))
    
    const result = await envStore.batchUpdateEnvConfigs(updates, batchForm.change_reason)
    
    if (result.success) {
      const { success, failed } = result.data
      ElMessage.success(`批量更新完成: 成功${success}个，失败${failed}个`)
      batchEditVisible.value = false
    } else {
      ElMessage.error(result.message || '批量更新失败')
    }
  } catch (error) {
    ElMessage.error(error.message || '批量更新失败')
  } finally {
    batchSubmitLoading.value = false
  }
}

const handleBatchEditClose = () => {
  batchEditList.value = []
  batchForm.change_reason = ''
}

const handleImport = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要从.env文件导入配置吗？这将覆盖数据库中的现有配置。',
      '确认导入',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await envStore.importFromEnvFile()
    
    if (result.success) {
      const { success, skipped, failed } = result.data
      ElMessage.success(`导入完成: 成功${success}个，跳过${skipped}个，失败${failed}个`)
    } else {
      ElMessage.error(result.message || '导入失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '导入失败')
    }
  }
}

const handleGenerate = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要生成新的.env文件吗？这将覆盖现有的.env文件。',
      '确认生成',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await envStore.generateEnvFile()
    
    if (result.success) {
      ElMessage.success('.env文件生成成功')
    } else {
      ElMessage.error(result.message || '生成失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '生成失败')
    }
  }
}

const handleCopy = (text) => {
  navigator.clipboard.writeText(text).then(() => {
    ElMessage.success('已复制到剪贴板')
  }).catch(() => {
    ElMessage.error('复制失败')
  })
}

const handleHistorySizeChange = (size) => {
  pagination.value.limit = size
  pagination.value.page = 1
  envStore.getChangeHistory({
    config_key: historyConfigKey.value,
    page: pagination.value.page,
    limit: pagination.value.limit
  })
}

const handleHistoryCurrentChange = (page) => {
  pagination.value.page = page
  envStore.getChangeHistory({
    config_key: historyConfigKey.value,
    page: pagination.value.page,
    limit: pagination.value.limit
  })
}

// 工具方法
const getCategoryName = (category) => {
  const categoryNames = {
    'database': '数据库配置',
    'api': 'API配置',
    'oss': '对象存储配置',
    'server': '服务器配置',
    'business': '业务配置'
  }
  return categoryNames[category] || category
}

const getTypeText = (type) => {
  const texts = {
    'string': '字符串',
    'number': '数字',
    'boolean': '布尔值',
    'json': 'JSON',
    'password': '密码'
  }
  return texts[type] || type
}

const getTypeColor = (type) => {
  const colors = {
    'string': 'primary',
    'number': 'success',
    'boolean': 'info',
    'json': 'warning',
    'password': 'danger'
  }
  return colors[type] || 'info'
}

const getChangeTypeText = (type) => {
  const texts = {
    'create': '创建',
    'update': '更新',
    'delete': '删除'
  }
  return texts[type] || type
}

const getChangeTypeColor = (type) => {
  const colors = {
    'create': 'success',
    'update': 'warning',
    'delete': 'danger'
  }
  return colors[type] || 'info'
}

const formatDateTime = (datetime) => {
  if (!datetime) return '-'
  return new Date(datetime).toLocaleString('zh-CN')
}

const getRowClassName = ({ row }) => {
  if (row.is_required && (!row.config_value || row.config_value === '未设置')) {
    return 'required-empty-row'
  }
  if (row.is_sensitive) {
    return 'sensitive-row'
  }
  return ''
}

// 生命周期
onMounted(() => {
  getEnvConfigs()
  getCategories()
})
</script>

<style scoped>
.env-config-page {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 40px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  font-size: 16px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.header-actions .el-button {
  padding: 8px 16px;
}

.search-form {
  margin-bottom: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.search-form :deep(.el-form-item__label) {
  color: white;
  font-weight: 500;
}

.search-form .el-button {
  margin-left: 8px;
}

.config-category {
  margin-bottom: 32px;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.category-header {
  padding: 16px 20px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.category-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
}

.category-header h3:before {
  content: '📁';
  margin-right: 8px;
  font-size: 16px;
}

.category-header .el-divider {
  margin: 12px 0 0 0;
  border-color: rgba(255, 255, 255, 0.3);
}

.config-table {
  margin: 0;
}

.config-table :deep(.el-table__header) {
  background-color: #fafbfc;
}

.config-table :deep(.el-table__row:hover) {
  background-color: #f8f9ff;
}

.config-key {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.config-key span {
  color: #2d3748;
  font-weight: 600;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
}

.config-tags {
  display: flex;
  gap: 4px;
}

.config-tags .el-tag {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
}

.config-description {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.config-description span {
  color: #4a5568;
  font-size: 13px;
  line-height: 1.4;
}

.type-tag {
  align-self: flex-start;
}

.config-value {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.value-content {
  flex: 1;
  min-width: 0;
}

.empty-value {
  color: #a0aec0;
  font-style: italic;
  font-size: 12px;
}

.sensitive-value {
  color: #e53e3e;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 12px;
  background-color: #fed7d7;
  padding: 2px 6px;
  border-radius: 4px;
  display: inline-block;
}

.normal-value {
  color: #2d3748;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 12px;
  word-break: break-all;
  line-height: 1.4;
}

.value-actions {
  display: flex;
  align-items: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.config-value:hover .value-actions {
  opacity: 1;
}

.value-actions .el-button {
  padding: 4px;
  min-height: auto;
  color: #718096;
}

.default-value {
  color: #718096;
  font-size: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.update-time {
  color: #718096;
  font-size: 12px;
}

.action-buttons {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 4px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 对话框样式 */
.el-dialog {
  border-radius: 12px;
  overflow: hidden;
}

.el-dialog :deep(.el-dialog__header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px 24px;
  margin: 0;
}

.el-dialog :deep(.el-dialog__title) {
  color: white;
  font-weight: 600;
}

.el-dialog :deep(.el-dialog__body) {
  padding: 24px;
}

.el-dialog :deep(.el-dialog__footer) {
  padding: 16px 24px;
  background-color: #fafbfc;
}

/* 表单样式 */
.el-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #2d3748;
}

.el-form :deep(.el-input__inner) {
  border-radius: 6px;
}

.el-form :deep(.el-textarea__inner) {
  border-radius: 6px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
}

/* 标签样式 */
.el-tag {
  border-radius: 4px;
  font-weight: 500;
}

/* 按钮样式 */
.el-button {
  border-radius: 6px;
  font-weight: 500;
}

.el-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.el-button--primary:hover {
  background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
}

/* 表格样式 */
.el-table {
  border-radius: 0 0 8px 8px;
  overflow: hidden;
}

.el-table :deep(.el-table__header-wrapper) {
  border-radius: 0;
}

.el-table :deep(.el-table__body-wrapper) {
  border-radius: 0 0 8px 8px;
}

/* 特殊行样式 */
.el-table :deep(.required-empty-row) {
  background-color: #fef5e7;
}

.el-table :deep(.required-empty-row:hover) {
  background-color: #fef2e0 !important;
}

.el-table :deep(.sensitive-row) {
  background-color: #fff5f5;
}

.el-table :deep(.sensitive-row:hover) {
  background-color: #fed7d7 !important;
}

/* 分页样式 */
.el-pagination {
  padding: 16px 0;
  background: white;
  border-radius: 0 0 8px 8px;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .env-config-page {
    padding: 10px;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 4px;
  }
  
  .header-actions .el-button {
    width: 100%;
  }
  
  .search-form {
    padding: 16px;
  }
  
  .search-form .el-form-item {
    margin-bottom: 16px;
  }
}

/* 加载状态样式 */
.el-loading-mask {
  border-radius: 8px;
}

/* 工具提示样式 */
.el-tooltip__popper {
  max-width: 300px;
}
</style>
