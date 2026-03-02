const db = require('../config/database');

// 获取通知列表
async function getNotifications(req, res) {
  try {
    const { unread, limit = 50 } = req.query;
    
    let sql = 'SELECT * FROM notifications';
    let params = [];
    
    if (unread === 'true') {
      sql += ' WHERE is_read = 0';
    }
    
    sql += ' ORDER BY created_at DESC LIMIT ?';
    params.push(parseInt(limit));
    
    const notifications = await db.query(sql, params);
    
    const unreadCount = await db.query('SELECT COUNT(*) as count FROM notifications WHERE is_read = 0');
    
    res.json({
      success: true,
      data: notifications,
      unread_count: unreadCount[0]?.count || 0
    });
  } catch (error) {
    console.error('获取通知列表失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// 标记为已读
async function markAsRead(req, res) {
  try {
    const { id } = req.params;
    
    await db.query('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
    
    res.json({ success: true, message: '通知已标记为已读' });
  } catch (error) {
    console.error('标记通知失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

// 标记全部为已读
async function markAllAsRead(req, res) {
  try {
    await db.query('UPDATE notifications SET is_read = 1 WHERE is_read = 0');
    
    res.json({ success: true, message: '全部通知已标记为已读' });
  } catch (error) {
    console.error('标记全部通知失败:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
