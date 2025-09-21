<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h2>仪表盘</h2>
      <p>欢迎使用AI试衣后台管理系统</p>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6" v-for="stat in stats" :key="stat.title">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: stat.color }">
              <el-icon size="24">
                <component :is="stat.icon" />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-title">{{ stat.title }}</div>
            </div>
          </div>
          <div class="stat-footer">
            <span class="stat-trend" :class="stat.trend > 0 ? 'positive' : 'negative'">
              <el-icon>
                <TrendCharts v-if="stat.trend > 0" />
                <Bottom v-else />
              </el-icon>
              {{ Math.abs(stat.trend) }}%
            </span>
            <span class="stat-desc">较上月</span>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :xs="24" :lg="12">
        <el-card title="用户增长趋势" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>用户增长趋势</span>
              <el-button type="text">查看详情</el-button>
            </div>
          </template>
          <div class="chart-container">
            <div class="chart-placeholder">
              <el-icon size="48" color="#ccc">
                <TrendCharts />
              </el-icon>
              <p>图表组件待集成</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :lg="12">
        <el-card title="试衣类型分布" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>试衣类型分布</span>
              <el-button type="text">查看详情</el-button>
            </div>
          </template>
          <div class="chart-container">
            <div class="chart-placeholder">
              <el-icon size="48" color="#ccc">
                <PieChart />
              </el-icon>
              <p>图表组件待集成</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 最近活动 -->
    <el-row :gutter="20" class="activity-row">
      <el-col :xs="24" :lg="16">
        <el-card title="最近试衣记录" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>最近试衣记录</span>
              <el-button type="text" @click="$router.push('/tryon-records')">查看全部</el-button>
            </div>
          </template>
          <el-table :data="recentTryons" style="width: 100%">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="username" label="用户" />
            <el-table-column prop="type" label="类型">
              <template #default="{ row }">
                <el-tag :type="getTryonTypeColor(row.type)">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态">
              <template #default="{ row }">
                <el-tag :type="getStatusColor(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="时间" />
          </el-table>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :lg="8">
        <el-card title="系统信息" shadow="hover">
          <div class="system-info">
            <div class="info-item">
              <span class="info-label">系统版本:</span>
              <span class="info-value">v1.0.0</span>
            </div>
            <div class="info-item">
              <span class="info-label">运行时间:</span>
              <span class="info-value">{{ uptime }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">数据库:</span>
              <span class="info-value">MySQL 8.0</span>
            </div>
            <div class="info-item">
              <span class="info-label">服务器:</span>
              <span class="info-value">Node.js</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useDashboardStore } from '@/stores/dashboard'
import {
  User,
  Picture,
  DataBoard,
  Setting,
  TrendCharts,
  Bottom,
  PieChart
} from '@element-plus/icons-vue'

export default {
  name: 'Dashboard',
  components: {
    User,
    Picture,
    DataBoard,
    Setting,
    TrendCharts,
    Bottom,
    PieChart
  },
  setup() {
    const dashboardStore = useDashboardStore()
    const uptime = ref('0天0小时')
    const stats = ref([])
    const recentTryons = ref([])
    
    // 加载仪表盘数据
    const loadDashboardData = async () => {
      try {
        const result = await dashboardStore.getOverview()
        
        if (result.success) {
          const data = result.data
          
          // 更新统计卡片
          stats.value = [
            {
              title: '总用户数',
              value: data.overview?.totalUsers?.toLocaleString() || '0',
              icon: 'User',
              color: '#409EFF',
              trend: calculateTrend(data.users?.thisMonth, data.users?.total)
            },
            {
              title: '总任务数',
              value: data.overview?.totalTasks?.toLocaleString() || '0',
              icon: 'Picture',
              color: '#67C23A',
              trend: calculateTrend(data.tasks?.thisMonth, data.tasks?.total)
            },
            {
              title: '今日新增',
              value: (data.users?.today || 0) + (data.tasks?.today || 0),
              icon: 'DataBoard',
              color: '#E6A23C',
              trend: 0
            },
            {
              title: '成功率',
              value: data.overview?.successRate ? data.overview.successRate + '%' : '0%',
              icon: 'Setting',
              color: '#F56C6C',
              trend: 0
            }
          ]
          
          // 更新最近任务
          if (data.recentTasks && data.recentTasks.length > 0) {
            recentTryons.value = data.recentTasks.map(task => ({
              id: task.id,
              username: task.user_nickname || '未知用户',
              type: getTryonModeText(task.tryon_mode),
              status: getTaskStatusText(task.task_status),
              createTime: formatDateTime(task.created_at)
            }))
          }
        }
      } catch (error) {
        ElMessage.error('加载仪表盘数据失败')
        console.error('Dashboard data loading error:', error)
      }
    }
    
    // 计算趋势
    const calculateTrend = (current, total) => {
      if (!current || !total) return 0
      return Math.round((current / total) * 100 * 10) / 10
    }
    
    // 获取试衣模式文本
    const getTryonModeText = (mode) => {
      const texts = {
        'top': '上装试穿',
        'bottom': '下装试穿',
        'outfit': '上下装试穿',
        'dress': '连衣裙试穿'
      }
      return texts[mode] || mode
    }
    
    // 获取任务状态文本
    const getTaskStatusText = (status) => {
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
    
    // 获取试衣类型颜色
    const getTryonTypeColor = (type) => {
      const colors = {
        '上装试穿': '',
        '下装试穿': 'success',
        '连衣裙试穿': 'warning',
        '上下装试穿': 'info'
      }
      return colors[type] || ''
    }
    
    // 获取状态颜色
    const getStatusColor = (status) => {
      const colors = {
        '成功': 'success',
        '等待中': 'info',
        '预处理': 'info',
        '处理中': 'warning',
        '后处理': 'warning',
        '失败': 'danger'
      }
      return colors[status] || ''
    }
    
    // 格式化时间
    const formatDateTime = (datetime) => {
      if (!datetime) return '-'
      return new Date(datetime).toLocaleString('zh-CN')
    }
    
    // 更新运行时间
    const updateUptime = () => {
      const start = new Date('2024-01-01')
      const now = new Date()
      const diff = now - start
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      uptime.value = `${days}天${hours}小时`
    }
    
    onMounted(() => {
      updateUptime()
      loadDashboardData()
      // 每小时更新一次运行时间
      setInterval(updateUptime, 3600000)
    })
    
    return {
      stats,
      recentTryons,
      uptime,
      getTryonTypeColor,
      getStatusColor
    }
  }
}
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.dashboard-header {
  margin-bottom: 24px;
}

.dashboard-header h2 {
  margin: 0 0 8px 0;
  color: #333;
  font-size: 24px;
  font-weight: 600;
}

.dashboard-header p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.stats-row {
  margin-bottom: 24px;
}

.stat-card {
  height: 120px;
}

.stat-content {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-title {
  font-size: 14px;
  color: #666;
}

.stat-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #999;
}

.stat-trend {
  display: flex;
  align-items: center;
}

.stat-trend.positive {
  color: #67C23A;
}

.stat-trend.negative {
  color: #F56C6C;
}

.charts-row {
  margin-bottom: 24px;
}

.activity-row {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  text-align: center;
  color: #999;
}

.chart-placeholder p {
  margin-top: 16px;
  font-size: 14px;
}

.system-info {
  padding: 16px 0;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  color: #666;
  font-size: 14px;
}

.info-value {
  color: #333;
  font-size: 14px;
  font-weight: 500;
}
</style>
