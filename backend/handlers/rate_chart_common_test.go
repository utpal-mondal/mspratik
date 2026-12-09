package handlers

import (
	"strings"
	"testing"

	"wms-backend/models"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func TestRateChartEntryScopedUsesClientCompany(t *testing.T) {
	db, err := gorm.Open(mysql.New(mysql.Config{
		DSN:                       "root:root@tcp(127.0.0.1:3306)/wms",
		SkipInitializeWithVersion: true,
	}), &gorm.Config{
		DryRun:               true,
		DisableAutomaticPing: true,
	})
	if err != nil {
		t.Fatalf("open dry-run database: %v", err)
	}

	companyID := uint(42)
	var entries []models.BrokerRateChart
	result := rateChartEntryScoped(db.Model(&models.BrokerRateChart{}), db, &companyID).Find(&entries)
	if result.Error != nil {
		t.Fatalf("build scoped rate-chart query: %v", result.Error)
	}

	sql := result.Statement.SQL.String()
	if !strings.Contains(sql, "client_id IN (SELECT `id` FROM `clients` WHERE company_id = ?") {
		t.Fatalf("expected rate-chart scope through company-owned clients, got SQL: %s", sql)
	}
	if strings.Contains(sql, "`broker_rate_charts`.`company_id`") {
		t.Fatalf("rate-chart query must not reference company_id on the chart table: %s", sql)
	}
}

func TestParseRateChartDateRange(t *testing.T) {
	start, end, errors := parseRateChartDateRange("2026-01-01", "2026-01-31")
	if len(errors) != 0 {
		t.Fatalf("expected valid date range, got errors: %v", errors)
	}
	if start == nil || start.Format("2006-01-02") != "2026-01-01" {
		t.Fatalf("unexpected start date: %v", start)
	}
	if end == nil || end.Format("2006-01-02") != "2026-01-31" {
		t.Fatalf("unexpected end date: %v", end)
	}
}

func TestParseRateChartDateRangeRejectsInvalidAndReversedDates(t *testing.T) {
	_, _, invalidErrors := parseRateChartDateRange("2026-02-31", "2026-03-01")
	if invalidErrors["start_date"] == "" {
		t.Fatalf("expected invalid start date error, got: %v", invalidErrors)
	}

	_, _, reversedErrors := parseRateChartDateRange("2026-02-01", "2026-01-01")
	if reversedErrors["end_date"] == "" {
		t.Fatalf("expected reversed range error, got: %v", reversedErrors)
	}
}
