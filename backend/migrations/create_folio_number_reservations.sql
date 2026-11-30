CREATE TABLE IF NOT EXISTS `folio_number_reservation` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `date` DATE NOT NULL,
  `folio_no` VARCHAR(32) NOT NULL,
  `token` CHAR(64) NOT NULL,
  `expires_at` DATETIME(3) NOT NULL,
  `created_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_folio_number_reservation_date_no` (`date`, `folio_no`),
  UNIQUE KEY `uni_folio_number_reservation_token` (`token`),
  KEY `idx_folio_number_reservation_expires_at` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
