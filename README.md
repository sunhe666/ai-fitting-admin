# AI试衣后台管理系统

基于 Element Plus + Vue 3 + JavaScript 的现代化后台管理系统。

## 功能特性

- 🎨 现代化的 UI 设计，基于 Element Plus
- 🔐 完整的登录认证系统
- 📊 数据可视化仪表盘
- 👥 用户管理功能
- 📸 试衣记录管理
- 📱 响应式布局，支持移动端
- 🎯 TypeScript 支持（可选）

## 技术栈

- **前端框架**: Vue 3
- **UI 组件库**: Element Plus
- **构建工具**: Vite
- **路由**: Vue Router
- **状态管理**: Pinia
- **HTTP 客户端**: Axios
- **样式**: CSS3

## 快速开始

### 安装依赖

```bash
cd admin
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 默认登录信息

- 用户名: `admin`
- 密码: `123456`

## 项目结构

```
admin/
├── public/                 # 静态资源
├── src/
│   ├── components/         # 公共组件
│   ├── layout/            # 布局组件
│   ├── router/            # 路由配置
│   ├── stores/            # 状态管理
│   ├── styles/            # 全局样式
│   ├── views/             # 页面组件
│   ├── App.vue            # 根组件
│   └── main.js            # 应用入口
├── index.html             # HTML 模板
├── vite.config.js         # Vite 配置
└── package.json           # 项目配置
```

## 主要页面

### 登录页面
- 路径: `/login`
- 功能: 用户登录认证

### 仪表盘
- 路径: `/dashboard`
- 功能: 数据统计、图表展示、系统概览

### 用户管理
- 路径: `/users`
- 功能: 用户列表、添加、编辑、删除用户

### 试衣记录
- 路径: `/tryon-records`
- 功能: 试衣记录查看、筛选、管理

## 开发指南

### 添加新页面

1. 在 `src/views/` 目录下创建新的 Vue 组件
2. 在 `src/router/index.js` 中添加路由配置
3. 如需侧边栏菜单，在路由的 `meta` 中配置 `title` 和 `icon`

### 状态管理

使用 Pinia 进行状态管理，stores 位于 `src/stores/` 目录。

### 样式规范

- 使用 CSS3 和 Element Plus 的设计规范
- 全局样式定义在 `src/styles/index.css`
- 组件样式使用 scoped

### API 集成

项目已配置 Axios，可在组件中导入使用：

```javascript
import axios from 'axios'

// API 调用示例
const response = await axios.get('/api/users')
```

## 部署说明

### 开发环境
- 前端: http://localhost:3000
- 后端代理: http://localhost:8080

### 生产环境
1. 运行 `npm run build` 构建项目
2. 将 `dist` 目录部署到 Web 服务器
3. 配置服务器代理 API 请求到后端服务

## 后续开发计划

- [ ] 集成图表组件 (ECharts)
- [ ] 添加更多管理功能
- [ ] 完善权限控制系统
- [ ] 添加国际化支持
- [ ] 优化移动端体验

## 注意事项

1. 当前登录功能使用模拟数据，需要集成实际的后端 API
2. 图表组件位置已预留，可后续集成 ECharts 或其他图表库
3. 部分功能显示"开发中"，需要根据实际需求完善

## 支持

如有问题或建议，请联系开发团队。
