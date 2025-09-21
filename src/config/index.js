/**
 * 前端配置文件
 */

// 环境配置
export const config = {
  // API配置
  api: {
    // 生产环境API地址
    baseURL: 'https://sunhe.site/api',
    // 开发环境使用代理
    devBaseURL: '/api',
    // 请求超时时间
    timeout: 30000
  },
  
  // 应用配置
  app: {
    name: 'AI试衣后台管理系统',
    version: '1.0.0',
    description: 'AI试衣项目后台管理系统'
  },
  
  // 默认登录信息
  auth: {
    defaultUsername: 'admin',
    defaultPassword: '123456'
  },
  
  // 分页配置
  pagination: {
    defaultPageSize: 20,
    pageSizes: [10, 20, 50, 100]
  },
  
  // 文件上传配置
  upload: {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  }
}

// 获取API基础地址
export const getApiBaseURL = () => {
  // 开发环境使用代理
  if (import.meta.env.DEV) {
    return config.api.devBaseURL
  }
  // 生产环境使用服务器地址
  return config.api.baseURL
}

export default config
