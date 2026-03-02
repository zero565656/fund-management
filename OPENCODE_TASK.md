# OpenCode 任务 - 基金监管系统前端问题修复

## 问题描述

用户访问 http://43.167.177.105 时，页面闪烁后变空白。

## 当前状态

### ✅ 已完成的部署

- Nginx 反向代理运行中（端口 80）
- 前端已构建生产版本（`frontend/dist/`）
- 后端 API 运行中（端口 3000）
- MySQL 数据库运行中

### ⚠️ 存在的问题

1. **页面闪烁后空白** - 可能是：
   - React Router 路由配置问题
   - 资源加载失败（JS/CSS 文件路径错误）
   - 浏览器缓存了旧版本
   - 前端代码有运行时错误

2. **Nginx 配置** - 已配置但可能有问题：
   ```nginx
   location / {
       root   /usr/share/nginx/html;
       index  index.html;
       try_files $uri $uri/ /index.html;
   }
   ```

## 需要完成的任务

### 1. 检查前端构建文件

```bash
# 检查构建文件是否正确
ls -la /usr/share/nginx/html/
cat /usr/share/nginx/html/index.html
ls -la /usr/share/nginx/html/assets/
```

### 2. 检查浏览器控制台错误

让用户打开浏览器开发者工具（F12），查看：
- Console 中的错误信息
- Network 中哪些资源加载失败
- 是否有 404 或 500 错误

### 3. 检查 Nginx 配置

```bash
# 验证配置
/usr/sbin/nginx -t

# 查看 Nginx 错误日志
tail -20 /var/log/nginx/error.log

# 查看访问日志
tail -20 /var/log/nginx/access.log
```

### 4. 可能的修复方案

#### 方案 A: 修复 Vite 基础路径

编辑 `frontend/vite.config.js`，添加 base 配置：

```javascript
export default defineConfig({
  base: '/',
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
```

然后重新构建：

```bash
cd /root/.openclaw/workspace-engineer/projects/fund-monitor/frontend
npm run build
cp -r dist/* /usr/share/nginx/html/
```

#### 方案 B: 检查 React Router 配置

确认 `frontend/src/main.jsx` 中的路由配置：

```javascript
import { BrowserRouter } from 'react-router-dom'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter basename="/">
    <App />
  </BrowserRouter>
)
```

#### 方案 C: 清除浏览器缓存

让用户：
1. 按 Ctrl+Shift+Delete 清除缓存
2. 或使用无痕模式访问
3. 或在 URL 后加版本号强制刷新：`http://43.167.177.105/?v=2`

### 5. 测试步骤

```bash
# 1. 测试 Nginx 是否正常
curl -I http://localhost:80

# 2. 测试前端页面
curl http://localhost:80 | head -20

# 3. 测试 API 代理
curl http://localhost:80/api/funds

# 4. 测试静态资源
curl http://localhost:80/assets/index-DnAxV6YE.js | head -5
```

## 项目位置

- **项目根目录**: `/root/.openclaw/workspace-engineer/projects/fund-monitor/`
- **前端源码**: `/root/.openclaw/workspace-engineer/projects/fund-monitor/frontend/`
- **前端构建**: `/usr/share/nginx/html/`
- **后端源码**: `/root/.openclaw/workspace-engineer/projects/fund-monitor/backend/`
- **Nginx 配置**: `/etc/nginx/nginx.conf`

## 成功标准

1. ✅ 访问 http://43.167.177.105 能正常显示页面
2. ✅ 页面不会闪烁或变空白
3. ✅ 能看到基金列表和统计数据
4. ✅ 浏览器 Console 无错误
5. ✅ Network 中所有资源加载成功（200 状态码）

## 相关文档

- `README.md` - 项目说明
- `DEPLOYMENT_COMPLETE.md` - 部署报告
- `STARTUP.md` - 启动指南

---

**创建时间**: 2026-03-02 09:56 CST  
**优先级**: 高  
**分配给**: OpenCode
