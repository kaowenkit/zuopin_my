CREATE TABLE IF NOT EXISTS `monthly_chart` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `chart_name` VARCHAR(50) CHARACTER SET utf8 COLLATE utf8_unicode_ci NOT NULL,
  `jan_value` INT NOT NULL,
  `feb_value` INT NOT NULL,
  `mar_value` INT NOT NULL,
  `apr_value` INT NOT NULL,
  `may_value` INT NOT NULL,
  `jun_value` INT NOT NULL,
  `jul_value` INT NOT NULL,
  `aug_value` INT NOT NULL,
  `sep_value` INT NOT NULL,
  `oct_value` INT NOT NULL,
  `nov_value` INT NOT NULL,
  `dec_value` INT NOT NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;