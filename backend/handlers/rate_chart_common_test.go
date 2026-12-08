package handlers

import "testing"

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
