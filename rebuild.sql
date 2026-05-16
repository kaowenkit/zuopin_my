-- =============================================
-- 資料庫重建腳本 rebuild.sql
-- 適用資料庫：my_data
-- 日期：2026/05/16
-- =============================================

USE my_data;

-- 刪除舊表（如果存在）
DROP TABLE IF EXISTS `my_users`;
DROP TABLE IF EXISTS `my_offices`;
DROP TABLE IF EXISTS `monthly_chart`;
DROP TABLE IF EXISTS `d_answers`;
DROP TABLE IF EXISTS `d_questions`;
DROP TABLE IF EXISTS `my_menus`;
DROP TABLE IF EXISTS `my_practices`;
DROP TABLE IF EXISTS `my_homes`;
DROP TABLE IF EXISTS `my_news`;

-- ---------------------------------------------
-- 1. my_users (一般用戶)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS `my_users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `sid` VARCHAR(255) NOT NULL,
  `FirstName` VARCHAR(255) NOT NULL,
  `LastName` VARCHAR(255) NOT NULL,
  `age` INT NOT NULL,
  `sex` VARCHAR(255) NOT NULL,
  `src` VARCHAR(255) NOT NULL DEFAULT 'logo.png',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sid_unique` (`sid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------
-- 2. my_offices (辦公室成員，可登入)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS `my_offices` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `sid` BIGINT NOT NULL,
  `username` VARCHAR(255) NOT NULL,
  `usernamel` VARCHAR(255) NOT NULL COMMENT '使用者姓氏',
  `password` VARCHAR(255) NOT NULL COMMENT '應使用 bcrypt 雜湊',
  `age` INT NOT NULL,
  `sex` VARCHAR(255) NOT NULL,
  `jub` VARCHAR(10) NOT NULL DEFAULT 'D' COMMENT '職等 A/B/C/D',
  `src` VARCHAR(255) NOT NULL DEFAULT '891.jpg',
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sid_unique` (`sid`),
  INDEX `idx_jub` (`jub`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------
-- 3. monthly_chart (月度統計圖表) -- 時間戳已改為駝峰
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS `monthly_chart` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `chart_name` VARCHAR(50) NOT NULL,
  `jan_value` INT NOT NULL DEFAULT 0,
  `feb_value` INT NOT NULL DEFAULT 0,
  `mar_value` INT NOT NULL DEFAULT 0,
  `apr_value` INT NOT NULL DEFAULT 0,
  `may_value` INT NOT NULL DEFAULT 0,
  `jun_value` INT NOT NULL DEFAULT 0,
  `jul_value` INT NOT NULL DEFAULT 0,
  `aug_value` INT NOT NULL DEFAULT 0,
  `sep_value` INT NOT NULL DEFAULT 0,
  `oct_value` INT NOT NULL DEFAULT 0,
  `nov_value` INT NOT NULL DEFAULT 0,
  `dec_value` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------
-- 4. d_answers (討論區回答)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS `d_answers` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `sid` VARCHAR(255) NOT NULL,
  `editor` VARCHAR(255) NOT NULL,
  `no_q` VARCHAR(255) NOT NULL,
  `no_a` VARCHAR(255) NOT NULL,
  `easy` VARCHAR(255) NOT NULL,
  `answer` TEXT NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------
-- 5. d_questions (討論區主題)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS `d_questions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `sid` VARCHAR(255) NOT NULL,
  `editor` VARCHAR(255) NOT NULL,
  `no_q` VARCHAR(255) NOT NULL,
  `src` VARCHAR(255) NOT NULL,
  `easy` VARCHAR(255) NOT NULL,
  `huifu` INT NOT NULL,
  `question` TEXT NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------
-- 6. my_menus (菜單選項)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS `my_menus` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `sid` INT NOT NULL,
  `menuName` VARCHAR(255) NOT NULL,
  `hrefName` VARCHAR(255) NOT NULL,
  `no` VARCHAR(255) NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------
-- 7. my_practices (練習選項)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS `my_practices` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `no` VARCHAR(255) NOT NULL,
  `sid` INT NOT NULL,
  `src` VARCHAR(255) NOT NULL,
  `jub` VARCHAR(255) NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------
-- 8. my_homes (家人)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS `my_homes` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `sid` INT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `age` INT NOT NULL,
  `sex` VARCHAR(255) NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------
-- 9. my_news (新聞)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS `my_news` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `sid` INT NOT NULL,
  `editor` VARCHAR(255) NOT NULL,
  `area` VARCHAR(255) NOT NULL,
  `easy` VARCHAR(255) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `no` VARCHAR(255) NOT NULL,
  `src` VARCHAR(255) NOT NULL,
  `story` TEXT NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- 完成