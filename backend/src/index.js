require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 路由
const fundsRouter = require('./routes/funds');
const statsRouter = require('./routes/stats');
const notificationsRouter = require('./routes/notifications');

app.use('/api/funds', fundsRouter);
app.use('/api/stats', statsRouter);
app.use('/api/notifications', notificationsRouter);

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 启动定时任务
const scheduler = require('./services/scheduler');
scheduler.startDailySync();
scheduler.startHourlyAnnouncementCheck();

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Fund Monitor API 运行在端口 ${PORT}`);
});

module.exports = app;
