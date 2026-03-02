# 基金监管系统 - 需求文档 V1.0

**创建时间**: 2026-03-02  
**项目状态**: 待开发  
**最后更新**: 2026-03-02

---

## 一、项目概述

| 项目 | 说明 |
|------|------|
| **项目名称** | 基金监管系统 (Fund Monitor) |
| **项目目标** | 个人基金监管 Web 应用，方便查看基金走势和动态 |
| **用户类型** | 单用户系统（无角色权限） |
| **部署方式** | 本地服务器运行 |

---

## 二、技术栈

| 层级 | 技术选型 |
|------|----------|
| **前端** | React + Vite |
| **后端** | Node.js + Express |
| **数据库** | MySQL |
| **数据源** | 天天基金 API |
| **定时任务** | Node-cron（每日净值更新） |

---

## 三、功能需求

### 3.1 基金列表管理

| 功能 | 说明 |
|------|------|
| 添加基金 | 手动输入基金代码，自动获取基金名称、类型等信息 |
| 删除基金 | 从列表中移除基金 |
| 基金分组 | 支持标签分类（股票型、债券型、混合型等） |
| 持有信息 | 记录持有份额、成本价、当前价、盈亏 |

### 3.2 基金走势查看

| 功能 | 说明 |
|------|------|
| 走势时间 | 近 1 年净值曲线 |
| 技术指标 | 不显示 |
| 对比功能 | 可选与基准指数对比 |

### 3.3 基金动态/公告

| 功能 | 说明 |
|------|------|
| 公告列表 | 展示基金公告（分红、拆分、经理变更等） |
| 推送方式 | 系统内通知（登录后在通知中心查看） |
| 持仓变化 | 展示季报/年报持仓信息 |

### 3.4 数据更新

| 功能 | 说明 |
|------|------|
| 净值更新 | 每日自动更新（定时任务） |
| 手动刷新 | 支持手动触发更新 |

### 3.5 数据统计

| 功能 | 说明 |
|------|------|
| 总览统计 | 总持仓、总盈亏、今日涨跌 |
| 盈亏排行 | 各基金盈亏排名 |
| 持仓分布 | 饼图展示（按基金类型） |

---

## 四、页面设计

| 页面 | 功能 |
|------|------|
| **首页** | 基金列表、总览统计、快速操作 |
| **基金详情** | 走势曲线、公告列表、基本信息、持有信息 |
| **通知中心** | 系统内公告推送、更新提醒 |
| **设置页** | 数据源配置、更新频率、推送开关 |

---

## 五、数据库设计 (MySQL)

### 5.1 funds - 基金基本信息表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT PRIMARY KEY | 自增 ID |
| code | VARCHAR(10) UNIQUE | 基金代码 |
| name | VARCHAR(100) | 基金名称 |
| type | VARCHAR(50) | 基金类型 |
| created_at | TIMESTAMP | 创建时间 |

### 5.2 holdings - 持有信息表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT PRIMARY KEY | 自增 ID |
| fund_code | VARCHAR(10) | 基金代码 |
| shares | DECIMAL(18,4) | 持有份额 |
| cost_price | DECIMAL(18,4) | 成本价 |
| current_price | DECIMAL(18,4) | 当前价 |
| profit_loss | DECIMAL(18,4) | 盈亏 |
| updated_at | TIMESTAMP | 更新时间 |

### 5.3 net_values - 净值历史表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT PRIMARY KEY | 自增 ID |
| fund_code | VARCHAR(10) | 基金代码 |
| date | DATE | 日期 |
| net_value | DECIMAL(18,4) | 净值 |
| daily_growth | DECIMAL(18,4) | 日增长率 |

### 5.4 announcements - 公告信息表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT PRIMARY KEY | 自增 ID |
| fund_code | VARCHAR(10) | 基金代码 |
| title | VARCHAR(200) | 公告标题 |
| content | TEXT | 公告内容 |
| publish_date | DATE | 发布日期 |
| created_at | TIMESTAMP | 创建时间 |

### 5.5 notifications - 系统通知表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT PRIMARY KEY | 自增 ID |
| title | VARCHAR(100) | 通知标题 |
| content | TEXT | 通知内容 |
| type | VARCHAR(50) | 通知类型 |
| is_read | BOOLEAN | 是否已读 |
| created_at | TIMESTAMP | 创建时间 |

---

## 六、开发计划

| 阶段 | 内容 | 预计时间 |
|------|------|----------|
| **Phase 1** | 项目初始化、数据库设计、API 对接 | 1-2 天 |
| **Phase 2** | 后端 API 开发（基金 CRUD、净值更新） | 2-3 天 |
| **Phase 3** | 前端页面开发（列表、详情、统计） | 2-3 天 |
| **Phase 4** | 定时任务、通知系统、测试部署 | 1-2 天 |

---

## 七、API 接口设计

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/funds` | GET | 获取基金列表 |
| `/api/funds` | POST | 添加基金 |
| `/api/funds/:code` | DELETE | 删除基金 |
| `/api/funds/:code` | PUT | 更新持有信息 |
| `/api/funds/:code/net-values` | GET | 获取净值走势（近 1 年） |
| `/api/funds/:code/announcements` | GET | 获取公告列表 |
| `/api/stats` | GET | 获取统计信息 |
| `/api/notifications` | GET | 获取通知列表 |
| `/api/notifications/:id/read` | POST | 标记通知为已读 |
| `/api/sync/:code` | POST | 手动同步基金数据 |

---

## 八、项目目录结构

```
fund-monitor/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── index.js
│   ├── package.json
│   └── config/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
├── database/
│   └── schema.sql
└── README.md
```

---

## 九、变更日志

| 日期 | 版本 | 变更内容 | 确认人 |
|------|------|----------|--------|
| 2026-03-02 | V1.0 | 初始版本 | 林林 |

---

## 十、确认签字

**需求确认**: ✅ 已确认  
**确认时间**: 2026-03-02  
**确认人**: 林林

---

> **备注**: 开发过程中如有需求变更，请及时沟通并更新本文档。
