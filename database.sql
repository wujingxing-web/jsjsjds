-- 宿舍管理系统数据库表结构

-- 创建数据库
CREATE DATABASE IF NOT EXISTS dorm_system DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE dorm_system;

-- 管理员表
CREATE TABLE IF NOT EXISTS admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(50) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'admin',
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 宿舍表
CREATE TABLE IF NOT EXISTS dorms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dorm_id VARCHAR(10) NOT NULL UNIQUE,
    floor INT NOT NULL,
    room INT NOT NULL,
    capacity INT NOT NULL DEFAULT 4,
    status VARCHAR(20) NOT NULL DEFAULT 'available',
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 学生表
CREATE TABLE IF NOT EXISTS students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    dorm_id VARCHAR(10) NOT NULL,
    bed_number VARCHAR(10) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT '正常',
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (dorm_id) REFERENCES dorms(dorm_id) ON DELETE CASCADE
);

-- 电费记录表
CREATE TABLE IF NOT EXISTS electric_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dorm_id VARCHAR(10) NOT NULL,
    electric_num DECIMAL(10,2) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dorm_id) REFERENCES dorms(dorm_id) ON DELETE CASCADE
);

-- 充值记录表
CREATE TABLE IF NOT EXISTS recharge_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dorm_id VARCHAR(10) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    operator VARCHAR(50) NOT NULL,
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dorm_id) REFERENCES dorms(dorm_id) ON DELETE CASCADE
);

-- 维修记录表
CREATE TABLE IF NOT EXISTS repair_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dorm_id VARCHAR(10) NOT NULL,
    type VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT '待处理',
    submitter VARCHAR(50) NOT NULL,
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    complete_time TIMESTAMP NULL,
    FOREIGN KEY (dorm_id) REFERENCES dorms(dorm_id) ON DELETE CASCADE
);

-- 违规记录表
CREATE TABLE IF NOT EXISTS violation_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dorm_id VARCHAR(10) NOT NULL,
    type VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    power INT NULL,
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dorm_id) REFERENCES dorms(dorm_id) ON DELETE CASCADE
);

-- 功率限制表
CREATE TABLE IF NOT EXISTS power_limits (
    id INT PRIMARY KEY AUTO_INCREMENT,
    max_power INT NOT NULL DEFAULT 2000,
    violation_action VARCHAR(50) NOT NULL DEFAULT '断电',
    recovery_time INT NOT NULL DEFAULT 30,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 初始化数据
-- 插入默认管理员
INSERT INTO admins (username, password, name, role) VALUES ('admin', 'admin123', '管理员', 'admin');

-- 插入默认功率限制
INSERT INTO power_limits (max_power, violation_action, recovery_time) VALUES (2000, '断电', 30);

-- 生成默认宿舍数据
INSERT INTO dorms (dorm_id, floor, room, capacity, status) VALUES
('101', 1, 1, 4, 'available'),
('102', 1, 2, 4, 'available'),
('103', 1, 3, 4, 'available'),
('104', 1, 4, 4, 'available'),
('105', 1, 5, 4, 'available'),
('106', 1, 6, 4, 'available'),
('107', 1, 7, 4, 'available'),
('108', 1, 8, 4, 'available'),
('109', 1, 9, 4, 'available'),
('110', 1, 10, 4, 'available'),
('201', 2, 1, 4, 'available'),
('202', 2, 2, 4, 'available'),
('203', 2, 3, 4, 'available'),
('204', 2, 4, 4, 'available'),
('205', 2, 5, 4, 'available'),
('206', 2, 6, 4, 'available'),
('207', 2, 7, 4, 'available'),
('208', 2, 8, 4, 'available'),
('209', 2, 9, 4, 'available'),
('210', 2, 10, 4, 'available'),
('301', 3, 1, 4, 'available'),
('302', 3, 2, 4, 'available'),
('303', 3, 3, 4, 'available'),
('304', 3, 4, 4, 'available'),
('305', 3, 5, 4, 'available'),
('306', 3, 6, 4, 'available'),
('307', 3, 7, 4, 'available'),
('308', 3, 8, 4, 'available'),
('309', 3, 9, 4, 'available'),
('310', 3, 10, 4, 'available'),
('401', 4, 1, 4, 'available'),
('402', 4, 2, 4, 'available'),
('403', 4, 3, 4, 'available'),
('404', 4, 4, 4, 'available'),
('405', 4, 5, 4, 'available'),
('406', 4, 6, 4, 'available'),
('407', 4, 7, 4, 'available'),
('408', 4, 8, 4, 'available'),
('409', 4, 9, 4, 'available'),
('410', 4, 10, 4, 'available'),
('501', 5, 1, 4, 'available'),
('502', 5, 2, 4, 'available'),
('503', 5, 3, 4, 'available'),
('504', 5, 4, 4, 'available'),
('505', 5, 5, 4, 'available'),
('506', 5, 6, 4, 'available'),
('507', 5, 7, 4, 'available'),
('508', 5, 8, 4, 'available'),
('509', 5, 9, 4, 'available'),
('510', 5, 10, 4, 'available');

-- 插入示例学生数据
INSERT INTO students (username, password, name, phone, dorm_id, bed_number, status) VALUES
('2021001', '123456', '张三', '13800138001', '101', '1', '正常'),
('2021002', '123456', '李四', '13800138002', '101', '2', '正常'),
('2021003', '123456', '王五', '13800138003', '102', '1', '正常'),
('2021004', '123456', '赵六', '13800138004', '102', '2', '正常');

-- 插入示例电费记录
INSERT INTO electric_records (dorm_id, electric_num, amount, create_time) VALUES
('101', 150.5, 90.3, '2026-03-01 10:00:00'),
('101', 165.2, 99.12, '2026-03-05 10:00:00'),
('102', 120.0, 72.0, '2026-03-01 10:00:00'),
('102', 135.8, 81.48, '2026-03-05 10:00:00');

-- 插入示例充值记录
INSERT INTO recharge_records (dorm_id, amount, operator, create_time) VALUES
('101', 100, '张三', '2026-03-01 14:30:00'),
('101', 50, '李四', '2026-03-03 09:15:00'),
('102', 200, '王五', '2026-03-02 16:45:00');

-- 插入示例维修记录
INSERT INTO repair_records (dorm_id, type, content, status, submitter, create_time, complete_time) VALUES
('101', '水电', '水龙头漏水', '已完成', '张三', '2026-03-01 10:00:00', '2026-03-01 16:00:00'),
('102', '家具', '椅子损坏', '处理中', '王五', '2026-03-05 09:00:00', NULL),
('101', '电器', '灯管不亮', '待处理', '李四', '2026-03-10 14:00:00', NULL);

-- 插入示例违规记录
INSERT INTO violation_records (dorm_id, type, description, power, create_time) VALUES
('101', '大功率电器', '使用电热水壶', 1800, '2026-03-05 20:30:00'),
('102', '私拉电线', '从阳台拉线到室外', NULL, '2026-03-08 15:20:00');
