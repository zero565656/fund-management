const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');

// 获取统计信息
router.get('/', statsController.getStats);

module.exports = router;
