const express = require('express');
const router = express.Router();
const fundController = require('../controllers/fundController');

// 获取基金列表
router.get('/', fundController.getFunds);

// 添加基金
router.post('/', fundController.addFund);

// 获取基金详情
router.get('/:code', fundController.getFund);

// 删除基金
router.delete('/:code', fundController.deleteFund);

// 更新持有信息
router.put('/:code', fundController.updateHolding);

// 获取净值走势
router.get('/:code/net-values', fundController.getNetValues);

// 获取公告列表
router.get('/:code/announcements', fundController.getAnnouncements);

// 手动同步基金数据
router.post('/sync/:code', fundController.syncFund);

module.exports = router;
