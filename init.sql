-- eldercare 数据库初始化脚本
-- 创建数据库和表结构

CREATE DATABASE IF NOT EXISTS eldercare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eldercare;

-- 用户表
CREATE TABLE IF NOT EXISTS `user` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `phone` VARCHAR(20) NOT NULL COMMENT '手机号',
  `password` VARCHAR(100) NOT NULL COMMENT '密码（BCrypt加密）',
  `real_name` VARCHAR(50) DEFAULT NULL COMMENT '真实姓名',
  `gender` VARCHAR(10) DEFAULT NULL COMMENT '性别',
  `birth_date` DATE DEFAULT NULL COMMENT '出生日期',
  `height` DECIMAL(5,2) DEFAULT NULL COMMENT '身高(cm)',
  `weight` DECIMAL(5,2) DEFAULT NULL COMMENT '体重(kg)',
  `avatar` VARCHAR(500) DEFAULT NULL COMMENT '头像URL',
  `emergency_contact` VARCHAR(20) DEFAULT NULL COMMENT '紧急联系人',
  `member_level` VARCHAR(20) DEFAULT 'NORMAL' COMMENT '会员等级',
  `points` INT DEFAULT 0 COMMENT '积分',
  `role` VARCHAR(20) DEFAULT 'MEMBER' COMMENT '角色：MEMBER/ADMIN',
  `status` VARCHAR(20) DEFAULT 'ENABLED' COMMENT '状态：ENABLED/DISABLED',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 短信验证码表
CREATE TABLE IF NOT EXISTS `sms_code` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `phone` VARCHAR(20) NOT NULL,
  `code` VARCHAR(10) NOT NULL,
  `expire_time` DATETIME NOT NULL,
  `used` TINYINT DEFAULT 0,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='短信验证码表';

-- Refresh Token 表
CREATE TABLE IF NOT EXISTS `refresh_token` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `token` VARCHAR(500) NOT NULL,
  `expire_time` DATETIME NOT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_token` (`token`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='刷新令牌表';

-- 健康记录表
CREATE TABLE IF NOT EXISTS `health_record` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `blood_pressure_sys` VARCHAR(20) DEFAULT NULL COMMENT '收缩压',
  `blood_pressure_dia` VARCHAR(20) DEFAULT NULL COMMENT '舒张压',
  `heart_rate` INT DEFAULT NULL COMMENT '心率',
  `blood_sugar` VARCHAR(20) DEFAULT NULL COMMENT '血糖',
  `temperature` VARCHAR(20) DEFAULT NULL COMMENT '体温',
  `record_date` DATE DEFAULT NULL,
  `remark` TEXT DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='健康记录表';

-- 评测问卷表
CREATE TABLE IF NOT EXISTS `assessment` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `status` VARCHAR(20) DEFAULT 'DRAFT' COMMENT 'DRAFT/PUBLISHED',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评测问卷表';

-- 评测题目表
CREATE TABLE IF NOT EXISTS `assessment_question` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `assessment_id` BIGINT NOT NULL,
  `question_text` TEXT NOT NULL,
  `question_type` VARCHAR(20) DEFAULT 'SINGLE' COMMENT 'SINGLE/MULTI/TEXT',
  `options` TEXT DEFAULT NULL COMMENT '选项JSON',
  `score` INT DEFAULT 0,
  `sort_order` INT DEFAULT 0,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_assessment_id` (`assessment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评测题目表';

-- 预约套餐表
CREATE TABLE IF NOT EXISTS `appointment_package` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `price` DECIMAL(10,2) DEFAULT 0,
  `points_cost` INT DEFAULT 0 COMMENT '积分消耗',
  `status` VARCHAR(20) DEFAULT 'ACTIVE',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约套餐表';

-- 预约时段表
CREATE TABLE IF NOT EXISTS `appointment_slot` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `package_id` BIGINT NOT NULL,
  `slot_date` DATE NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `total_slots` INT DEFAULT 10,
  `available_slots` INT DEFAULT 10,
  `status` VARCHAR(20) DEFAULT 'AVAILABLE',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_package_id` (`package_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约时段表';

-- 预约记录表
CREATE TABLE IF NOT EXISTS `appointment` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `package_id` BIGINT NOT NULL,
  `slot_id` BIGINT NOT NULL,
  `appointment_time` DATETIME NOT NULL,
  `status` VARCHAR(20) DEFAULT 'PENDING' COMMENT 'PENDING/CONFIRMED/CANCELED/COMPLETED',
  `remark` VARCHAR(500) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约记录表';

-- 社区活动表
CREATE TABLE IF NOT EXISTS `community_activity` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `cover_image` VARCHAR(500) DEFAULT NULL,
  `location` VARCHAR(200) DEFAULT NULL,
  `start_time` DATETIME NOT NULL,
  `end_time` DATETIME NOT NULL,
  `max_participants` INT DEFAULT 50,
  `current_participants` INT DEFAULT 0,
  `status` VARCHAR(20) DEFAULT 'UPCOMING' COMMENT 'UPCOMING/ONGOING/ENDED/CANCELED',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='社区活动表';

-- 活动报名表
CREATE TABLE IF NOT EXISTS `activity_registration` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `activity_id` BIGINT NOT NULL,
  `user_id` BIGINT NOT NULL,
  `status` VARCHAR(20) DEFAULT 'REGISTERED' COMMENT 'REGISTERED/CANCELED/CHECKED_IN',
  `check_in_time` DATETIME DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_activity_user` (`activity_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动报名表';

-- 站内消息表
CREATE TABLE IF NOT EXISTS `message` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `sender_id` BIGINT DEFAULT NULL,
  `receiver_id` BIGINT NOT NULL,
  `title` VARCHAR(200) DEFAULT NULL,
  `content` TEXT NOT NULL,
  `type` VARCHAR(20) DEFAULT 'SYSTEM' COMMENT 'SYSTEM/USER',
  `is_read` TINYINT DEFAULT 0,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_receiver_id` (`receiver_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='站内消息表';

-- 积分流水表
CREATE TABLE IF NOT EXISTS `point_transaction` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `type` VARCHAR(50) NOT NULL COMMENT '类型：EARN/CONSUME',
  `change_amount` INT NOT NULL COMMENT '变化量（正负）',
  `balance_after` INT NOT NULL COMMENT '变化后余额',
  `remain_amount` INT DEFAULT 0 COMMENT '剩余可用量（用于FIFO扣减）',
  `batch_tx_id` BIGINT DEFAULT NULL COMMENT '来源批次ID',
  `expire_time` DATETIME DEFAULT NULL,
  `description` VARCHAR(500) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分流水表';

-- 用户积分记录表（兼容旧表）
CREATE TABLE IF NOT EXISTS `user_point_record` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `type` VARCHAR(50) NOT NULL,
  `amount` INT NOT NULL,
  `balance` INT NOT NULL,
  `reason` VARCHAR(200) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户积分记录表';

-- 评测结果表
CREATE TABLE IF NOT EXISTS `assessment_result` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `assessment_id` BIGINT NOT NULL,
  `total_score` INT DEFAULT 0,
  `result_text` TEXT DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评测结果表';

-- AI 对话会话表
CREATE TABLE IF NOT EXISTS `chat_session` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `session_name` VARCHAR(100) DEFAULT '新对话',
  `first_message` VARCHAR(200) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI对话会话表';

-- AI 对话消息表
CREATE TABLE IF NOT EXISTS `chat_message` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `session_id` BIGINT NOT NULL,
  `role` VARCHAR(20) NOT NULL COMMENT 'user/assistant',
  `message` TEXT NOT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_session_id` (`session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI对话消息表';

-- 系统配置表
CREATE TABLE IF NOT EXISTS `sys_config` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `config_key` VARCHAR(100) NOT NULL,
  `config_value` TEXT DEFAULT NULL,
  `description` VARCHAR(200) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_config_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- 插入默认管理员账号（密码: NewPass@123456）
INSERT INTO `user` (`phone`, `password`, `real_name`, `role`, `status`) VALUES
('13812345679', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', '管理员', 'ADMIN', 'ENABLED');

-- 插入默认测试数据
INSERT INTO `community_activity` (`title`, `description`, `start_time`, `end_time`, `max_participants`, `status`) VALUES
('健康讲座：老年人血压管理', '邀请三甲医院心血管专家讲解高血压防治知识', '2026-09-01 14:00:00', '2026-09-01 16:00:00', 30, 'UPCOMING'),
('太极拳晨练班', '专业教练带领，适合老年人的舒缓运动', '2026-09-02 07:00:00', '2026-09-02 08:00:00', 20, 'UPCOMING'),
('手工DIY活动', '制作环保袋，锻炼动手能力', '2026-09-03 15:00:00', '2026-09-03 17:00:00', 15, 'UPCOMING'),
('免费体检日', '血常规、血压、血糖检测', '2026-09-05 09:00:00', '2026-09-05 11:00:00', 50, 'UPCOMING');

INSERT INTO `appointment_package` (`name`, `description`, `price`, `points_cost`, `status`) VALUES
('基础体检套餐', '血常规+尿常规+血压+血糖', 199.00, 100, 'ACTIVE'),
('全面体检套餐', '基础套餐+肝功能+肾功能+心电图', 399.00, 200, 'ACTIVE'),
('老年专项体检', '全面套餐+骨密度+眼底检查', 599.00, 300, 'ACTIVE');

INSERT INTO `assessment` (`title`, `description`, `status`) VALUES
('老年人健康自评量表', '评估您的日常健康状况', 'PUBLISHED');

INSERT INTO `sys_config` (`config_key`, `config_value`, `description`) VALUES
('site_name', '颐锦康养智慧养老社区', '站点名称'),
('contact_phone', '400-888-8888', '联系电话'),
('address', '北京市朝阳区养老示范园区1号', '地址');
