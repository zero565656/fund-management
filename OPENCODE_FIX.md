# OpenCode 任务：修复基金监管系统前端页面空白问题

## 问题描述

用户访问 http://43.167.177.105 时，页面闪烁后变空白。

## 当前环境

- **项目路径**: `/root/.openclaw/workspace-engineer/projects/fund-monitor/`
- **前端构建**: `/usr/share/nginx/html/`
- **Nginx 配置**: `/etc/nginx/nginx.conf`
- **后端服务**: 运行在端口 3000

## 任务目标

修复前端页面空白问题，让用户能正常访问系统。

## 执行步骤

### 1. 检查当前状态

```bash
# 检查 Nginx 状态
ps aux | grep nginx
curl -I http://localhost:80

# 检查后端状态
curl http://localhost:3000/api/funds

# 检查构建文件
ls -la /usr/share/nginx/html/
cat /usr/share/nginx/html/index.html
```

### 2. 查看错误日志

```bash
# Nginx 错误日志
tail -30 /var/log/nginx/error.log

# Nginx 访问日志
tail -30 /var/log/nginx/access.log
```

### 3. 检查前端配置

查看 `frontend/vite.config.js` 和 `frontend/src/main.jsx`

### 4. 修复方案

#### 如果问题是 Vite 基础路径：

编辑 `frontend/vite.config.js`：

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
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
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['antd', '@ant-design/icons'],
          charts: ['recharts']
        }
      }
    }
  }
})
```

#### 如果问题是 React Router：

编辑 `frontend/src/main.jsx`：

```javascript
import { BrowserRouter } from 'react-router-dom'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
```

### 5. 重新构建和部署

```bash
cd /root/.openclaw/workspace-engineer/projects/fund-monitor/frontend

# 清理缓存
rm -rf node_modules/.vite
rm -rf dist

# 重新构建
npm run build

# 复制到 Nginx 目录
cp -r dist/* /usr/share/nginx/html/

# 重启 Nginx
pkill -9 nginx && /usr/sbin/nginx
```

### 6. 测试验证

```bash
# 测试前端
curl http://localhost:80 | head -20

# 测试 API
curl http://localhost:80/api/funds

# 测试静态资源
curl http://localhost:80/assets/index.js | head -5

# 公网测试
curl http://43.167.177.105/api/stats
```

## 成功标准

1. ✅ 访问 http://43.167.177.105 能正常显示页面
2. ✅ 页面不会闪烁或变空白
3. ✅ 能看到基金列表和统计数据
4. ✅ 浏览器 Console 无错误
5. ✅ 所有静态资源加载成功（200 状态码）

## 注意事项

- 保持后端服务运行
- 确保 Nginx 配置正确
- 检查文件权限（Nginx 用户要能读取）
- 清除浏览器缓存测试

---

**优先级**: 高  
**开始时间**: 立即执行  
**完成后**: 向用户汇报结果
