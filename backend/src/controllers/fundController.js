const db = require('../config/database');
const fundService = require('../services/fundService');

// 获取基金列表
async function getFunds(req, res) {
  try {
    const funds = await db.query(`
      SELECT f.*, h.shares, h.cost_price, h.current_price, h.profit_loss, h.updated_at
      FROM funds f
      LEFT JOIN holdings h ON f.code = h.fund_code
      ORDER BY f.created_at DESC
    `);
    res.json({ success: true, data: funds });
  } catch (error) {
    console.error('获取基金列表失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// 添加基金
async function addFund(req, res) {
  try {
    const { code, shares, cost_price } = req.body;
    
    if (!code) {
      return res.status(400).json({ success: false, error: '基金代码不能为空' });
    }

    // 从天天基金获取基金信息
    const fundInfo = await fundService.fetchFundInfo(code);
    
    // 插入基金基本信息
    await db.query(
      'INSERT INTO funds (code, name, type) VALUES (?, ?, ?)',
      [code, fundInfo.name, fundInfo.type]
    );

    // 插入持有信息
    if (shares || cost_price) {
      await db.query(
        'INSERT INTO holdings (fund_code, shares, cost_price) VALUES (?, ?, ?)',
        [code, shares || 0, cost_price || 0]
      );
    }

    // 获取最新净值
    await fundService.syncNetValues(code);

    res.json({ success: true, message: '基金添加成功', data: fundInfo });
  } catch (error) {
    console.error('添加基金失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// 获取基金详情
async function getFund(req, res) {
  try {
    const { code } = req.params;
    
    const funds = await db.query(
      'SELECT * FROM funds WHERE code = ?',
      [code]
    );
    
    if (funds.length === 0) {
      return res.status(404).json({ success: false, error: '基金不存在' });
    }

    const holdings = await db.query(
      'SELECT * FROM holdings WHERE fund_code = ?',
      [code]
    );

    res.json({ 
      success: true, 
      data: {
        ...funds[0],
        holding: holdings[0] || null
      }
    });
  } catch (error) {
    console.error('获取基金详情失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// 删除基金
async function deleteFund(req, res) {
  try {
    const { code } = req.params;
    
    await db.query('DELETE FROM holdings WHERE fund_code = ?', [code]);
    await db.query('DELETE FROM net_values WHERE fund_code = ?', [code]);
    await db.query('DELETE FROM announcements WHERE fund_code = ?', [code]);
    await db.query('DELETE FROM funds WHERE code = ?', [code]);
    
    res.json({ success: true, message: '基金删除成功' });
  } catch (error) {
    console.error('删除基金失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// 更新持有信息
async function updateHolding(req, res) {
  try {
    const { code } = req.params;
    const { shares, cost_price } = req.body;
    
    const result = await db.query(
      `UPDATE holdings SET 
        shares = COALESCE(?, shares),
        cost_price = COALESCE(?, cost_price)
       WHERE fund_code = ?`,
      [shares, cost_price, code]
    );

    if (result.affectedRows === 0) {
      await db.query(
        'INSERT INTO holdings (fund_code, shares, cost_price) VALUES (?, ?, ?)',
        [code, shares || 0, cost_price || 0]
      );
    }

    res.json({ success: true, message: '持有信息更新成功' });
  } catch (error) {
    console.error('更新持有信息失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// 获取净值走势
async function getNetValues(req, res) {
  try {
    const { code } = req.params;
    
    const netValues = await db.query(
      `SELECT date, net_value, daily_growth 
       FROM net_values 
       WHERE fund_code = ? 
       ORDER BY date DESC 
       LIMIT 365`,
      [code]
    );

    res.json({ success: true, data: netValues.reverse() });
  } catch (error) {
    console.error('获取净值走势失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// 获取公告列表
async function getAnnouncements(req, res) {
  try {
    const { code } = req.params;
    
    const announcements = await db.query(
      `SELECT id, title, publish_date, created_at 
       FROM announcements 
       WHERE fund_code = ? 
       ORDER BY publish_date DESC 
       LIMIT 20`,
      [code]
    );

    res.json({ success: true, data: announcements });
  } catch (error) {
    console.error('获取公告列表失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// 同步基金数据
async function syncFund(req, res) {
  try {
    const { code } = req.params;
    
    await fundService.syncNetValues(code);
    await fundService.syncAnnouncements(code);
    
    res.json({ success: true, message: '数据同步成功' });
  } catch (error) {
    console.error('同步基金数据失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = {
  getFunds,
  addFund,
  getFund,
  deleteFund,
  updateHolding,
  getNetValues,
  getAnnouncements,
  syncFund
};
