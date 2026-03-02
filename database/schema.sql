-- 基金监管系统数据库结构
-- 创建时间：2026-03-02

-- 创建数据库
CREATE DATABASE IF NOT EXISTS fund_monitor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE fund_monitor;

-- 1. 基金基本信息表
CREATE TABLE IF NOT EXISTS funds (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(10) UNIQUE NOT NULL COMMENT '基金代码',
    name VARCHAR(100) NOT NULL COMMENT '基金名称',
    type VARCHAR(50) COMMENT '基金类型',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_code (code),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='基金基本信息表';

-- 2. 持有信息表
CREATE TABLE IF NOT EXISTS holdings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    fund_code VARCHAR(10) NOT NULL COMMENT '基金代码',
    shares DECIMAL(18,4) DEFAULT 0 COMMENT '持有份额',
    cost_price DECIMAL(18,4) DEFAULT 0 COMMENT '成本价',
    current_price DECIMAL(18,4) DEFAULT 0 COMMENT '当前价',
    profit_loss DECIMAL(18,4) DEFAULT 0 COMMENT '盈亏',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_fund_code (fund_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='持有信息表';

-- 3. 净值历史表
CREATE TABLE IF NOT EXISTS net_values (
    id INT PRIMARY KEY AUTO_INCREMENT,
    fund_code VARCHAR(10) NOT NULL COMMENT '基金代码',
    date DATE NOT NULL COMMENT '日期',
    net_value DECIMAL(18,4) NOT NULL COMMENT '净值',
    daily_growth DECIMAL(18,4) COMMENT '日增长率',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_code_date (fund_code, date),
    INDEX idx_fund_date (fund_code, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='净值历史表';

-- 4. 公告信息表
CREATE TABLE IF NOT EXISTS announcements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    fund_code VARCHAR(10) NOT NULL COMMENT '基金代码',
    title VARCHAR(200) NOT NULL COMMENT '公告标题',
    content TEXT COMMENT '公告内容',
    publish_date DATE COMMENT '发布日期',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_fund_code (fund_code),
    INDEX idx_publish_date (publish_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公告信息表';

-- 5. 系统通知表
CREATE TABLE IF NOT EXISTS notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL COMMENT '通知标题',
    content TEXT COMMENT '通知内容',
    type VARCHAR(50) DEFAULT 'info' COMMENT '通知类型',
    is_read TINYINT(1) DEFAULT 0 COMMENT '是否已读',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统通知表';
