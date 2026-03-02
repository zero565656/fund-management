# 基金监管系统 - 公网访问指南

## ✅ 部署完成

**公网 IP**: `http://43.167.177.105`

**服务状态**:
- ✅ Nginx 反向代理运行中（端口 80）
- ✅ 前端服务运行中（端口 5173）
- ✅ 后端 API 运行中（端口 3000）
- ✅ MySQL 数据库运行中（端口 3306）

---

## 🌐 访问方式

### 方式 1: 通过 Nginx（推荐）

**访问地址**: http://43.167.177.105

Nginx 配置：
- `/` → 前端页面 (localhost:5173)
- `/api` → 后端 API (localhost:3000)

### 方式 2: 直接访问（需要开放端口）

- **前端**: http://43.167.177.105:5173
- **后端**: http://43.167.177.105:3000

---

## 🔒 云安全组配置

如果无法访问，需要在云服务商控制台开放端口：

### 腾讯云/阿里云/华为云等

1. 登录云服务器控制台
2. 找到「安全组」或「防火墙」设置
3. 添加入站规则：
   - **端口**: 80
   - **协议**: TCP
   - **授权对象**: 0.0.0.0/0
   - **描述**: Web 访问

### 如果直接访问（不推荐）

需要开放以下端口：
- 80 (Nginx)
- 3000 (后端 API)
- 5173 (前端开发服务器)

---

## 📋 测试步骤

### 1. 测试 Nginx 代理

```bash
# 测试前端
curl http://43.167.177.105

# 测试 API
curl http://43.167.177.105/api/funds

# 测试健康检查
curl http://43.167.177.105/api/stats
```

### 2. 浏览器访问

打开浏览器访问：http://43.167.177.105

应该能看到基金监管系统首页。

---

## 🔧 服务管理

### 查看服务状态

```bash
# Nginx
ps aux | grep nginx

# 后端
ps aux | grep "node src/index.js"

# 前端
ps aux | grep "vite"

# MySQL
systemctl status mysqld
```

### 重启服务

```bash
# 重启 Nginx
pkill nginx && /usr/sbin/nginx

# 重启后端（需要重新进入目录）
cd /root/.openclaw/workspace-engineer/projects/fund-monitor/backend
npm start &

# 重启前端
cd /root/.openclaw/workspace-engineer/projects/fund-monitor/frontend
npm run dev &
```

---

## 📊 当前测试数据

**已添加基金**:
- 代码：000001
- 名称：华夏成长混合
- 持有：1000 份
- 成本：1.5 元/份

**API 测试**:
```bash
# 获取基金列表
curl http://43.167.177.105/api/funds

# 获取统计信息
curl http://43.167.177.105/api/stats

# 获取净值走势
curl http://43.167.177.105/api/funds/000001/net-values
```

---

## ⚠️ 注意事项

### 开发环境 vs 生产环境

**当前状态**: 开发环境
- 前端使用 Vite 开发服务器（热重载）
- 适合测试和开发
- 不建议长期在公网运行

**生产环境部署**（建议）:
1. 前端构建：`npm run build`
2. 使用 Nginx 提供静态文件
3. 配置 HTTPS 证书
4. 使用 PM2 管理 Node.js 进程

### 安全建议

1. **尽快配置 HTTPS**（可以使用 Let's Encrypt 免费证书）
2. **添加访问认证**（Basic Auth 或登录系统）
3. **限制 API 访问频率**
4. **定期备份数据库**

---

## 🎯 快速验证

在浏览器访问：http://43.167.177.105

应该能看到：
- ✅ 基金列表页面
- ✅ 统计卡片（持有基金数、总成本等）
- ✅ 「添加基金」按钮
- ✅ 基金数据表格

点击基金代码可以查看详情和走势曲线。

---

## 📞 故障排查

### 如果访问不了

1. **检查安全组**: 确认 80 端口已开放
2. **测试本地访问**: `curl http://localhost:80`
3. **检查 Nginx 日志**: `tail -f /var/log/nginx/error.log`
4. **检查服务状态**: 确保后端和前端都在运行

### 常见错误

**502 Bad Gateway**: 后端服务未启动
**504 Gateway Timeout**: 后端响应超时
**404 Not Found**: 前端页面路径错误

---

**配置时间**: 2026-03-02 09:35 CST  
**配置人**: 码匠 🔧
