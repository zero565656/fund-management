const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notificationsController');

// 获取通知列表
router.get('/', notificationsController.getNotifications);

// 标记为已读
router.post('/:id/read', notificationsController.markAsRead);

// 标记全部为已读
router.post('/read-all', notificationsController.markAllAsRead);

module.exports = router;
