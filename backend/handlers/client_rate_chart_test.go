package handlers

import "testing"

func TestValidateClientRateChartRequestAcceptsCompleteEntry(t *testing.T) {
	req := clientRateChartRequest{
		FromDate:         "2026-01-01",
		ToDate:           "2026-12-31",
		ClientID:         1,
		ProductID:        2,
		LoadingPointID:   3,
		UnloadingPointID: 4,
		ClientPrice:      "1250.50",
	}

	errors, fromDate, toDate, price := validateClientRateChartRequest(&req)
	if len(errors) != 0 {
		t.Fatalf("expected valid entry, got errors: %v", errors)
	}
	if fromDate.Format("2006-01-02") != req.FromDate || toDate.Format("2006-01-02") != req.ToDate {
		t.Fatalf("unexpected normalized dates: %s to %s", fromDate.Format("2006-01-02"), toDate.Format("2006-01-02"))
	}
	if price != 1250.50 {
		t.Fatalf("expected price 1250.50, got %v", price)
	}
}

func TestValidateClientRateChartRequestRejectsReversedDatesAndInvalidPrice(t *testing.T) {
	req := clientRateChartRequest{
		FromDate:    "2026-12-31",
		ToDate:      "2026-01-01",
		ClientPrice: "-1",
	}

	errors, _, _, _ := validateClientRateChartRequest(&req)
	if errors["to_date"] == "" {
		t.Fatal("expected an error when the end date is before the start date")
	}
	if errors["client_price"] == "" {
		t.Fatal("expected an error for a negative client price")
	}
	for _, field := range []string{"client_id", "product_id", "loading_point_id", "unloading_point_id"} {
		if errors[field] == "" {
			t.Errorf("expected a validation error for %q", field)
		}
	}
}
