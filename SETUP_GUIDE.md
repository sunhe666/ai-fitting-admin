# AI试衣后台管理系统 - 启动指南

## 项目概述

这是一个基于 Vue 3 + Element Plus + Pinia 构建的现代化后台管理系统，用于管理AI试衣项目的用户、任务、管理员等数据。

## 技术栈

- **前端框架**: Vue 3 (Composition API)
- **UI组件库**: Element Plus
- **状态管理**: Pinia
- **路由管理**: Vue Router 4
- **构建工具**: Vite
- **HTTP客户端**: Axios
- **开发语言**: JavaScript

## 功能特性

### 已实现功能

1. **用户认证**
   - 管理员登录/登出
   - JWT Token 认证
   - 权限验证

2. **仪表盘**
   - 实时统计数据展示
   - 用户、任务、图片统计
   - 最近任务记录

3. **用户管理**
   - 用户列表查看
   - 用户详情展示
   - 用户状态管理（启用/禁用）
   - 用户统计信息

4. **试衣任务管理**
   - 任务列表查看
   - 任务详情展示
   - 任务删除
   - 多种筛选条件

5. **管理员管理**
   - 管理员列表
   - 添加/编辑/删除管理员
   - 角色权限管理

6. **操作日志**
   - 管理员操作记录
   - 日志详情查看
   - 多维度筛选

7. **系统管理**
   - 统计数据生成
   - 过期数据清理
   - 系统信息查看

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0

### 安装依赖

```bash
cd admin
npm install
```

### 开发环境启动

```bash
npm run dev
```

启动后访问: http://localhost:8080

### 生产环境构建

```bash
npm run build
```

构建产物将输出到 `dist` 目录。

## 项目结构

```
admin/
├── public/                 # 静态资源
├── src/
│   ├── api/               # API 接口定义
│   │   ├── index.js       # Axios 配置
│   │   ├── auth.js        # 认证接口
│   │   ├── dashboard.js   # 仪表盘接口
│   │   ├── users.js       # 用户管理接口
│   │   ├── tasks.js       # 任务管理接口
│   │   ├── admins.js      # 管理员接口
│   │   ├── logs.js        # 日志接口
│   │   └── system.js      # 系统管理接口
│   ├── components/        # 公共组件
│   ├── layout/           # 布局组件
│   │   └── index.vue     # 主布局
│   ├── router/           # 路由配置
│   │   └── index.js      # 路由定义
│   ├── stores/           # Pinia 状态管理
│   │   ├── user.js       # 用户状态
│   │   ├── dashboard.js  # 仪表盘状态
│   │   ├── users.js      # 用户管理状态
│   │   └── tasks.js      # 任务管理状态
│   ├── styles/           # 全局样式
│   ├── views/            # 页面组件
│   │   ├── Login.vue     # 登录页
│   │   ├── Dashboard.vue # 仪表盘
│   │   ├── Users.vue     # 用户管理
│   │   ├── TryonRecords.vue # 试衣记录
│   │   ├── Admins.vue    # 管理员管理
│   │   ├── Logs.vue      # 操作日志
│   │   ├── System.vue    # 系统管理
│   │   └── 404.vue       # 404页面
│   ├── App.vue           # 根组件
│   └── main.js           # 入口文件
├── index.html            # HTML 模板
├── package.json          # 项目配置
├── vite.config.js        # Vite 配置
└── README.md            # 项目说明
```

## 配置说明

### Vite 配置 (vite.config.js)

```javascript
export default defineConfig({
  server: {
    port: 8080,           // 前端端口
    proxy: {
      '/api': {
        target: 'http://localhost:3000',  // 后端API地址
        changeOrigin: true
      }
    }
  }
})
```

### API 配置

所有API请求都通过 `src/api/index.js` 中配置的 axios 实例发送，包含：

- 请求拦截器：自动添加 JWT Token
- 响应拦截器：统一错误处理
- 超时设置：30秒

## 默认账号

- 用户名: `admin`
- 密码: `123456`

> **注意**: 请在生产环境中修改默认密码！

## API 接口对接

前端通过以下API与后端通信：

### 认证接口
- `POST /api/admin/auth/login` - 管理员登录
- `GET /api/admin/auth/me` - 获取当前用户信息
- `POST /api/admin/auth/logout` - 登出

### 仪表盘接口
- `GET /api/admin/dashboard/overview` - 获取概览数据
- `GET /api/admin/dashboard/history` - 获取历史统计

### 用户管理接口
- `GET /api/admin/users` - 获取用户列表
- `GET /api/admin/users/:id` - 获取用户详情
- `PUT /api/admin/users/:id/status` - 更新用户状态

### 任务管理接口
- `GET /api/admin/tasks` - 获取任务列表
- `GET /api/admin/tasks/:taskId` - 获取任务详情
- `DELETE /api/admin/tasks/:taskId` - 删除任务

### 管理员管理接口
- `GET /api/admin/admins` - 获取管理员列表
- `POST /api/admin/admins` - 创建管理员
- `GET /api/admin/admins/:id` - 获取管理员详情
- `PUT /api/admin/admins/:id` - 更新管理员
- `DELETE /api/admin/admins/:id` - 删除管理员

### 操作日志接口
- `GET /api/admin/logs` - 获取操作日志

### 系统管理接口
- `POST /api/admin/system/generate-stats` - 生成统计数据
- `POST /api/admin/system/cleanup` - 清理过期数据

## 权限系统

系统支持基于角色的权限控制：

### 角色类型
- `super_admin` - 超级管理员（所有权限）
- `admin` - 管理员（大部分权限）
- `operator` - 操作员（基础权限）

### 权限检查
- 路由级别：通过路由守卫检查登录状态
- 接口级别：后端验证 JWT Token 和权限
- 页面级别：根据用户角色显示/隐藏功能

## 开发指南

### 添加新页面

1. 在 `src/views/` 下创建页面组件
2. 在 `src/router/index.js` 中添加路由
3. 如需要，在 `src/api/` 下添加相应的API接口
4. 在 `src/stores/` 下添加状态管理

### 添加新的API接口

1. 在相应的 API 文件中添加接口方法
2. 在 store 中调用 API 并管理状态
3. 在组件中使用 store 获取数据

### 样式规范

- 使用 Element Plus 的设计规范
- 页面间距统一为 20px
- 卡片组件使用 `el-card`
- 表格分页统一使用 `el-pagination`

## 部署说明

### 开发环境部署

```bash
npm run dev
```

### 生产环境部署

```bash
# 构建
npm run build

# 将 dist 目录部署到 Web 服务器
# 例如 nginx, apache 等
```

### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 故障排除

### 常见问题

1. **登录后立即跳转到登录页**
   - 检查后端服务是否启动
   - 检查 JWT Token 是否正确返回

2. **API 请求失败**
   - 检查 vite.config.js 中的代理配置
   - 检查后端服务端口是否正确

3. **页面空白**
   - 检查浏览器控制台错误信息
   - 检查路由配置是否正确

4. **权限相关问题**
   - 检查用户角色和权限配置
   - 检查后端权限验证逻辑

### 调试技巧

1. 使用浏览器开发者工具查看网络请求
2. 检查 localStorage 中的 token 和用户信息
3. 查看 Vue DevTools 中的 Pinia 状态

## 更新日志

### v1.0.0 (2024-01-01)
- 初始版本发布
- 实现基础的后台管理功能
- 支持用户、任务、管理员管理
- 集成操作日志和系统管理

## 联系方式

如有问题或建议，请联系开发团队。
