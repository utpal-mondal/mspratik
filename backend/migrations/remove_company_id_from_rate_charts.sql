SET @client_rate_chart_company_column_exists = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'client_rate_charts'
    AND COLUMN_NAME = 'company_id'
);
SET @drop_client_rate_chart_company_column_sql = IF(
  @client_rate_chart_company_column_exists > 0,
  'ALTER TABLE `client_rate_charts` DROP COLUMN `company_id`',
  'SELECT 1'
);
PREPARE drop_client_rate_chart_company_column_stmt FROM @drop_client_rate_chart_company_column_sql;
EXECUTE drop_client_rate_chart_company_column_stmt;
DEALLOCATE PREPARE drop_client_rate_chart_company_column_stmt;

SET @broker_rate_chart_company_column_exists = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'broker_rate_charts'
    AND COLUMN_NAME = 'company_id'
);
SET @drop_broker_rate_chart_company_column_sql = IF(
  @broker_rate_chart_company_column_exists > 0,
  'ALTER TABLE `broker_rate_charts` DROP COLUMN `company_id`',
  'SELECT 1'
);
PREPARE drop_broker_rate_chart_company_column_stmt FROM @drop_broker_rate_chart_company_column_sql;
EXECUTE drop_broker_rate_chart_company_column_stmt;
DEALLOCATE PREPARE drop_broker_rate_chart_company_column_stmt;
