const cron = require('node-cron');
const fundService = require('./fundService');
const db = require('../config/database');

/**
 * 每日净值更新任务
 * 默认每天 18:00 执行
 */
async function startDailySync() {
  // 每天 18:00 执行
  cron.schedule('0 18 * * *', async () => {
    console.log('开始执行每日净值同步任务...');
    
    try {
      // 获取所有基金
      const funds = await db.query('SELECT code FROM funds');
      
      for (const fund of funds) {
        try {
          await fundService.syncNetValues(fund.code);
          await fundService.syncAnnouncements(fund.code);
          console.log(`基金 ${fund.code} 同步完成`);
        } catch (error) {
          console.error(`基金 ${fund.code} 同步失败:`, error.message);
        }
      }
      
      // 更新持有信息价格
      await fundService.updateHoldingsPrices();
      
      // 创建系统通知
      await db.query(
        `INSERT INTO notifications (title, content, type) 
         VALUES (?, ?, ?)`,
        ['每日数据同步完成', `已成功同步 ${funds.length} 只基金的数据`, 'success']
      );
      
      console.log('每日净值同步任务完成');
    } catch (error) {
      console.error('每日同步任务执行失败:', error);
      
      await db.query(
        `INSERT INTO notifications (title, content, type) 
         VALUES (?, ?, ?)`,
        ['每日数据同步失败', error.message, 'error']
      );
    }
  });
  
  console.log('每日净值同步定时任务已启动（每天 18:00）');
}

/**
 * 每小时检查一次公告
 */
async function startHourlyAnnouncementCheck() {
  cron.schedule('0 * * * *', async () => {
    console.log('执行公告检查任务...');
    
    try {
      const funds = await db.query('SELECT code FROM funds');
      
      for (const fund of funds) {
        await fundService.syncAnnouncements(fund.code);
      }
    } catch (error) {
      console.error('公告检查任务失败:', error);
    }
  });
  
  console.log('公告检查定时任务已启动（每小时）');
}

module.exports = {
  startDailySync,
  startHourlyAnnouncementCheck
};
