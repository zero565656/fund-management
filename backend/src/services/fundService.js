const axios = require('axios');
const db = require('../config/database');

/**
 * 从天天基金 API 获取基金基本信息
 * API: http://fundgz.1234567.com.cn/js/{code}.js
 */
async function fetchFundInfo(code) {
  try {
    const response = await axios.get(
      `http://fundgz.1234567.com.cn/js/${code}.js`,
      {
        headers: {
          'Referer': 'http://fund.eastmoney.com/',
          'User-Agent': 'Mozilla/5.0'
        },
        timeout: 5000
      }
    );
    
    // 解析 JSONP 响应
    const jsonStr = response.data.replace(/jsonpgz\(/, '').replace(/\);/, '');
    const data = JSON.parse(jsonStr);
    
    return {
      name: data.name,
      type: data.jjzl || '未知',
      code: data.fundcode
    };
  } catch (error) {
    console.error(`获取基金 ${code} 信息失败:`, error.message);
    throw new Error(`获取基金信息失败：${error.message}`);
  }
}

/**
 * 同步基金净值数据（近 1 年）
 * API: http://fund.eastmoney.com/pingzhongdata/{code}.js
 */
async function syncNetValues(code) {
  try {
    const response = await axios.get(
      `http://fund.eastmoney.com/pingzhongdata/${code}.js`,
      {
        headers: {
          'Referer': `http://fund.eastmoney.com/${code}.html`,
          'User-Agent': 'Mozilla/5.0'
        },
        timeout: 10000
      }
    );
    
    // 解析 JS 文件中的净值数据
    const content = response.data;
    
    // 提取单位净值历史数据
    const netValueMatch = content.match(/Data_netWorthTrend\s*=\s*\[([\s\S]*?)\];/);
    if (!netValueMatch) {
      throw new Error('无法解析净值数据');
    }
    
    const netValueStr = netValueMatch[1].replace(/,\s*$/, '');
    const netValueData = JSON.parse(`[${netValueStr}]`);
    
    // 插入或更新净值数据
    for (const item of netValueData) {
      const date = new Date(item.x).toISOString().split('T')[0];
      const netValue = item.y;
      const dailyGrowth = item.dayIncrease || 0;
      
      await db.query(
        `INSERT INTO net_values (fund_code, date, net_value, daily_growth)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           net_value = VALUES(net_value),
           daily_growth = VALUES(daily_growth)`,
        [code, date, netValue, dailyGrowth]
      );
    }
    
    console.log(`基金 ${code} 净值数据同步成功，共 ${netValueData.length} 条`);
    return netValueData.length;
  } catch (error) {
    console.error(`同步基金 ${code} 净值失败:`, error.message);
    throw error;
  }
}

/**
 * 同步基金公告数据
 * API: http://api.fund.eastmoney.com/FundNews/GetFundNewsList
 */
async function syncAnnouncements(code) {
  try {
    const response = await axios.get(
      'http://api.fund.eastmoney.com/FundNews/GetFundNewsList',
      {
        params: {
          fundcode: code,
          pageIndex: 1,
          pageSize: 20
        },
        headers: {
          'Referer': `http://fund.eastmoney.com/${code}.html`,
          'User-Agent': 'Mozilla/5.0'
        },
        timeout: 10000
      }
    );
    
    const announcements = response.data.Data || [];
    
    for (const item of announcements) {
      await db.query(
        `INSERT INTO announcements (fund_code, title, content, publish_date)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
           title = VALUES(title)`,
        [code, item.Title, item.Content || '', item.ShowTime]
      );
    }
    
    console.log(`基金 ${code} 公告数据同步成功，共 ${announcements.length} 条`);
    return announcements.length;
  } catch (error) {
    console.error(`同步基金 ${code} 公告失败:`, error.message);
    throw error;
  }
}

/**
 * 更新持有信息的当前价格和盈亏
 */
async function updateHoldingsPrices() {
  try {
    const holdings = await db.query('SELECT fund_code, shares, cost_price FROM holdings');
    
    for (const holding of holdings) {
      try {
        const response = await axios.get(
          `http://fundgz.1234567.com.cn/js/${holding.fund_code}.js`,
          {
            headers: {
              'Referer': 'http://fund.eastmoney.com/',
              'User-Agent': 'Mozilla/5.0'
            },
            timeout: 5000
          }
        );
        
        const jsonStr = response.data.replace(/jsonpgz\(/, '').replace(/\);/, '');
        const data = JSON.parse(jsonStr);
        
        const currentPrice = parseFloat(data.dwjz);
        const costPrice = parseFloat(holding.cost_price);
        const shares = parseFloat(holding.shares);
        
        if (shares > 0 && costPrice > 0) {
          const profitLoss = (currentPrice - costPrice) * shares;
          
          await db.query(
            `UPDATE holdings 
             SET current_price = ?, profit_loss = ? 
             WHERE fund_code = ?`,
            [currentPrice, profitLoss, holding.fund_code]
          );
        }
      } catch (error) {
        console.error(`更新基金 ${holding.fund_code} 价格失败:`, error.message);
      }
    }
    
    console.log('持有信息价格更新完成');
  } catch (error) {
    console.error('更新持有信息价格失败:', error.message);
    throw error;
  }
}

module.exports = {
  fetchFundInfo,
  syncNetValues,
  syncAnnouncements,
  updateHoldingsPrices
};
