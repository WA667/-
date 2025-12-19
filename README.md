# 医疗健康应用系统

一个完整的医疗健康管理系统，包含用户端和管理后台。

## 🌟 功能特性

### 用户端
- 用户注册/登录
- 个人资料管理
- 健康记录管理
- 用药提醒
- 科室导航
- 医院地图
- 药店地图
- 健康资讯
- 健康视频
- 紧急联系人

### 管理后台
- 管理员登录
- 文章管理（支持Word文档上传）
- 视频管理（支持本地上传或URL）
- 用户管理
- 数据统计
- 系统设置

## 🚀 快速开始

### 本地运行

1. 安装依赖
```bash
cd backend
npm install
```

2. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件，设置数据库密码等
```

3. 初始化数据库
```bash
npm run init-db
```

4. 启动服务
```bash
npm start
```

5. 访问应用
- 用户端: http://localhost:3001
- 管理后台: http://localhost:3001/admin/login.html

### 默认账号
- 管理员: admin / admin123

## 📦 技术栈

- **后端**: Node.js + Express
- **数据库**: MySQL
- **认证**: JWT
- **前端**: 原生 HTML/CSS/JavaScript
- **地图**: 高德地图 API

## 🌐 部署

详细部署指南请查看：
- [Railway 部署指南](railway部署指南.md) - 推荐，免费
- [通用部署指南](部署指南.md)

## 📝 环境变量

```
PORT=3001
NODE_ENV=production
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=medical_health
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

## 📄 许可证

MIT
