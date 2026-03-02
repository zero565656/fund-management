const db = require('../config/database');

async function getStats(req, res) {
  try {
    // 总持仓统计
    const totalStats = await db.query(`
      SELECT 
        COUNT(DISTINCT h.fund_code) as total_funds,
        SUM(h.shares) as total_shares,
        SUM(h.shares * h.cost_price) as total_cost,
        SUM(h.shares * h.current_price) as total_current,
        SUM(h.profit_loss) as total_profit_loss
      FROM holdings h
      WHERE h.shares > 0
    `);

    // 各基金盈亏排行
    const profitRanking = await db.query(`
      SELECT 
        f.code,
        f.name,
        f.type,
        h.shares,
        h.cost_price,
        h.current_price,
        h.profit_loss,
        CASE 
          WHEN h.cost_price > 0 THEN (h.current_price - h.cost_price) / h.cost_price * 100 
          ELSE 0 
        END as profit_rate
      FROM holdings h
      JOIN funds f ON h.fund_code = f.code
      WHERE h.shares > 0
      ORDER BY h.profit_loss DESC
    `);

    // 持仓分布（按基金类型）
    const typeDistribution = await db.query(`
      SELECT 
        f.type,
        COUNT(*) as fund_count,
        SUM(h.shares * h.current_price) as total_value
      FROM holdings h
      JOIN funds f ON h.fund_code = f.code
      WHERE h.shares > 0 AND f.type IS NOT NULL
      GROUP BY f.type
    `);

    res.json({
      success: true,
      data: {
        overview: totalStats[0] || {
          total_funds: 0,
          total_cost: 0,
          total_current: 0,
          total_profit_loss: 0
        },
        profit_ranking: profitRanking,
        type_distribution: typeDistribution
      }
    });
  } catch (error) {
    console.error('获取统计信息失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = {
  getStats
};
