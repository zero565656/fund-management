# 基金监管系统 - 快速启动指南

## 环境要求

- **Node.js**: v18+ 
- **MySQL**: 8.0+
- **npm**: v9+

## 一、数据库配置

### 1.1 创建数据库

```bash
# 登录 MySQL
mysql -u root -p

# 执行数据库脚本
source database/schema.sql
```

或者手动执行：

```sql
CREATE DATABASE IF NOT EXISTS fund_monitor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 1.2 配置数据库连接

编辑 `backend/.env` 文件：

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的 MySQL 密码
DB_NAME=fund_monitor
PORT=3000
NODE_ENV=development
```

## 二、后端启动

### 2.1 安装依赖

```bash
cd backend
npm install
```

### 2.2 启动后端服务

```bash
npm start
```

后端将在 `http://localhost:3000` 启动

### 2.3 验证后端

访问：`http://localhost:3000/health`

应返回：
```json
{
  "status": "ok",
  "timestamp": "2026-03-02T..."
}
```

## 三、前端启动

### 3.1 安装依赖

```bash
cd frontend
npm install
```

### 3.2 启动开发服务器

```bash
npm run dev
```

前端将在 `http://localhost:5173` 启动

### 3.3 访问应用

打开浏览器访问：`http://localhost:5173`

## 四、功能测试

### 4.1 添加基金

1. 点击首页右上角「添加基金」按钮
2. 输入基金代码（如：000001）
3. 输入持有份额和成本价（可选）
4. 点击确定

系统会自动：
- 从天天基金获取基金信息
- 同步近 1 年的净值数据
- 获取最新公告

### 4.2 查看基金详情

点击基金代码或「详情」按钮，可以查看：
- 基金基本信息
- 持有信息（份额、成本、盈亏）
- 净值走势曲线（近 1 年）
- 基金公告列表

### 4.3 数据统计

首页顶部显示：
- 持有基金数量
- 总成本
- 当前市值
- 总盈亏

### 4.4 通知中心

- 查看系统通知（数据同步完成/失败等）
- 标记通知为已读
- 一键全部标记已读

## 五、定时任务

系统内置了两个定时任务：

### 5.1 每日净值同步

- **时间**: 每天 18:00
- **内容**: 同步所有基金的净值数据和公告
- **通知**: 同步完成后创建系统通知

### 5.2 每小时公告检查

- **时间**: 每小时整点
- **内容**: 检查并同步基金公告

## 六、API 接口文档

### 基金相关

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/funds` | GET | 获取基金列表 |
| `/api/funds` | POST | 添加基金 |
| `/api/funds/:code` | GET | 获取基金详情 |
| `/api/funds/:code` | PUT | 更新持有信息 |
| `/api/funds/:code` | DELETE | 删除基金 |
| `/api/funds/:code/net-values` | GET | 获取净值走势 |
| `/api/funds/:code/announcements` | GET | 获取公告列表 |
| `/api/sync/:code` | POST | 手动同步数据 |

### 统计相关

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/stats` | GET | 获取统计信息（总览、盈亏排行、持仓分布） |

### 通知相关

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/notifications` | GET | 获取通知列表 |
| `/api/notifications/:id/read` | POST | 标记为已读 |
| `/api/notifications/read-all` | POST | 全部标记已读 |

## 七、生产环境部署

### 7.1 构建前端

```bash
cd frontend
npm run build
```

构建产物在 `frontend/dist` 目录

### 7.2 使用 Nginx 部署

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 7.3 使用 PM2 管理后端

```bash
# 安装 PM2
npm install -g pm2

# 启动后端
cd backend
pm2 start src/index.js --name fund-monitor

# 设置开机自启
pm2 startup
pm2 save
```

## 八、常见问题

### Q: 添加基金时提示获取基金信息失败

A: 检查网络连接，天天基金 API 可能需要稳定的国内网络环境。

### Q: 数据库连接失败

A: 检查 `.env` 文件中的数据库配置，确保 MySQL 服务已启动。

### Q: 前端页面空白

A: 打开浏览器开发者工具查看控制台错误，通常是后端 API 未启动或代理配置问题。

### Q: 净值数据为空

A: 新添加的基金需要等待数据同步完成，可以手动点击「同步数据」按钮。

## 九、开发计划

- [x] Phase 1: 项目初始化、数据库设计、API 对接
- [x] Phase 2: 后端 API 开发（基金 CRUD、净值更新）
- [x] Phase 3: 前端页面开发（列表、详情、统计）
- [ ] Phase 4: 定时任务、通知系统、测试部署

---

**技术支持**: 有问题请联系开发团队  
**数据源**: 天天基金 API  
**最后更新**: 2026-03-02
