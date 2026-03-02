#!/bin/bash

# 基金监管系统 API 测试脚本

BASE_URL="http://localhost:3000/api"

echo "======================================"
echo "基金监管系统 API 测试"
echo "======================================"
echo ""

# 1. 健康检查
echo "1. 健康检查..."
curl -s $BASE_URL/../health | jq .
echo ""

# 2. 获取基金列表（初始应为空）
echo "2. 获取基金列表..."
curl -s $BASE_URL/funds | jq .
echo ""

# 3. 添加基金（测试用：华夏成长混合 000001）
echo "3. 添加基金 000001..."
curl -s -X POST $BASE_URL/funds \
  -H "Content-Type: application/json" \
  -d '{
    "code": "000001",
    "shares": 1000,
    "cost_price": 1.5
  }' | jq .
echo ""

# 4. 获取基金详情
echo "4. 获取基金详情..."
curl -s $BASE_URL/funds/000001 | jq .
echo ""

# 5. 获取净值走势
echo "5. 获取净值走势..."
curl -s $BASE_URL/funds/000001/net-values | jq '.data | length'
echo "（显示数据条数）"
echo ""

# 6. 获取公告列表
echo "6. 获取公告列表..."
curl -s $BASE_URL/funds/000001/announcements | jq '.data | length'
echo "（显示公告条数）"
echo ""

# 7. 获取统计信息
echo "7. 获取统计信息..."
curl -s $BASE_URL/stats | jq .
echo ""

# 8. 获取通知列表
echo "8. 获取通知列表..."
curl -s $BASE_URL/notifications | jq .
echo ""

echo "======================================"
echo "测试完成！"
echo "======================================"
