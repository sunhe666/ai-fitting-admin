<template>
  <div class="system-page">
    <el-row :gutter="20">
      <!-- 统计数据生成 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>统计数据生成</span>
          </template>
          
          <el-form :model="statsForm" label-width="100px">
            <el-form-item label="统计类型">
              <el-select v-model="statsForm.stat_type" placeholder="选择统计类型" style="width: 100%">
                <el-option label="日统计" value="daily" />
                <el-option label="周统计" value="weekly" />
                <el-option label="月统计" value="monthly" />
              </el-select>
            </el-form-item>
            <el-form-item label="统计日期">
              <el-date-picker
                v-model="statsForm.stat_date"
                type="date"
                placeholder="选择日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                @click="handleGenerateStats"
                :loading="statsLoading"
              >
                生成统计数据
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 数据清理 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>数据清理</span>
          </template>
          
          <el-form :model="cleanupForm" label-width="100px">
            <el-form-item label="清理类型">
              <el-select v-model="cleanupForm.type" placeholder="选择清理类型" style="width: 100%">
                <el-option label="过期任务" value="tasks" />
                <el-option label="过期统计" value="stats" />
                <el-option label="全部" value="" />
              </el-select>
            </el-form-item>
            <el-form-item label="保留天数">
              <el-input-number
                v-model="cleanupForm.days"
                :min="1"
                :max="365"
                placeholder="保留天数"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="danger"
                @click="handleCleanupData"
                :loading="cleanupLoading"
              >
                清理过期数据
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>

    <!-- 系统信息 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>系统信息</span>
              <el-button @click="refreshSystemInfo">
                <el-icon><Refresh /></el-icon>
                刷新
              </el-button>
            </div>
          </template>

          <el-row :gutter="20">
            <el-col :span="8">
              <el-card shadow="never">
                <el-statistic
                  title="服务器时间"
                  :value="systemInfo.serverTime"
                  suffix=""
                />
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="never">
                <el-statistic
                  title="系统运行时间"
                  :value="systemInfo.uptime"
                  suffix=""
                />
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card shadow="never">
                <el-statistic
                  title="Node.js 版本"
                  :value="systemInfo.nodeVersion"
                  suffix=""
                />
              </el-card>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>

    <!-- 操作历史 -->
    <el-row style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>最近操作历史</span>
          </template>
          
          <el-timeline>
            <el-timeline-item
              v-for="item in operationHistory"
              :key="item.id"
              :timestamp="formatDateTime(item.timestamp)"
              :type="item.type"
            >
              <el-card>
                <h4>{{ item.title }}</h4>
                <p>{{ item.description }}</p>
                <p v-if="item.result">结果: {{ item.result }}</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { systemAPI } from '@/api/system'

// 响应式数据
const statsLoading = ref(false)
const cleanupLoading = ref(false)

// 统计表单
const statsForm = reactive({
  stat_type: 'daily',
  stat_date: new Date().toISOString().split('T')[0]
})

// 清理表单
const cleanupForm = reactive({
  type: 'tasks',
  days: 7
})

// 系统信息
const systemInfo = reactive({
  serverTime: new Date().toLocaleString('zh-CN'),
  uptime: '0天0小时0分钟',
  nodeVersion: 'v18.x.x'
})

// 操作历史
const operationHistory = ref([
  {
    id: 1,
    title: '生成日统计数据',
    description: '为2023-12-01生成日统计数据',
    result: '成功生成统计数据',
    timestamp: new Date(),
    type: 'success'
  },
  {
    id: 2,
    title: '清理过期任务',
    description: '清理7天前的过期任务数据',
    result: '清理了156条过期记录',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    type: 'warning'
  }
])

// 方法
const handleGenerateStats = async () => {
  try {
    if (!statsForm.stat_type || !statsForm.stat_date) {
      ElMessage.warning('请选择统计类型和日期')
      return
    }

    await ElMessageBox.confirm(
      `确定要生成 ${statsForm.stat_date} 的${getStatTypeText(statsForm.stat_type)}数据吗？`,
      '确认生成',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    statsLoading.value = true
    const response = await systemAPI.generateStats(statsForm)
    
    if (response.success) {
      ElMessage.success('统计数据生成成功')
      
      // 添加到操作历史
      operationHistory.value.unshift({
        id: Date.now(),
        title: `生成${getStatTypeText(statsForm.stat_type)}数据`,
        description: `为${statsForm.stat_date}生成${getStatTypeText(statsForm.stat_type)}数据`,
        result: '成功生成统计数据',
        timestamp: new Date(),
        type: 'success'
      })
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '生成统计数据失败')
    }
  } finally {
    statsLoading.value = false
  }
}

const handleCleanupData = async () => {
  try {
    const typeText = getCleanupTypeText(cleanupForm.type)
    
    await ElMessageBox.confirm(
      `确定要清理${cleanupForm.days}天前的${typeText}数据吗？此操作不可恢复！`,
      '确认清理',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    cleanupLoading.value = true
    const response = await systemAPI.cleanupData(cleanupForm)
    
    if (response.success) {
      const result = response.data
      let resultText = ''
      
      if (result.tasks !== undefined) {
        resultText += `清理了${result.tasks}个过期任务`
      }
      if (result.stats !== undefined) {
        if (resultText) resultText += ', '
        resultText += `清理了${result.stats}条过期统计`
      }
      
      ElMessage.success(`数据清理完成: ${resultText}`)
      
      // 添加到操作历史
      operationHistory.value.unshift({
        id: Date.now(),
        title: `清理过期${typeText}`,
        description: `清理${cleanupForm.days}天前的${typeText}数据`,
        result: resultText,
        timestamp: new Date(),
        type: 'warning'
      })
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '清理数据失败')
    }
  } finally {
    cleanupLoading.value = false
  }
}

const refreshSystemInfo = () => {
  systemInfo.serverTime = new Date().toLocaleString('zh-CN')
  // 这里可以调用实际的API获取系统信息
  ElMessage.success('系统信息已刷新')
}

// 工具方法
const getStatTypeText = (type) => {
  const texts = {
    daily: '日统计',
    weekly: '周统计',
    monthly: '月统计'
  }
  return texts[type] || type
}

const getCleanupTypeText = (type) => {
  const texts = {
    tasks: '任务',
    stats: '统计',
    '': '全部'
  }
  return texts[type] || '数据'
}

const formatDateTime = (datetime) => {
  if (!datetime) return '-'
  return new Date(datetime).toLocaleString('zh-CN')
}

// 生命周期
onMounted(() => {
  refreshSystemInfo()
})
</script>

<style scoped>
.system-page {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.el-statistic {
  text-align: center;
}
</style>
