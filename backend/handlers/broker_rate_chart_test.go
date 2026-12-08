package handlers

import "testing"

func TestValidateBrokerRateChartRequestAcceptsCompleteEntry(t *testing.T) {
	req := brokerRateChartRequest{
		Date:             "2026-12-08",
		ClientID:         1,
		ProductID:        2,
		LoadingPointID:   3,
		UnloadingPointID: 4,
		BrokerPrice:      "1250.50",
	}

	errors, date, price := validateBrokerRateChartRequest(&req)
	if len(errors) != 0 {
		t.Fatalf("expected valid entry, got errors: %v", errors)
	}
	if date.Format("2006-01-02") != req.Date {
		t.Fatalf("expected date %q, got %q", req.Date, date.Format("2006-01-02"))
	}
	if price != 1250.50 {
		t.Fatalf("expected price 1250.50, got %v", price)
	}
}

func TestValidateBrokerRateChartRequestRejectsInvalidFields(t *testing.T) {
	req := brokerRateChartRequest{
		Date:        "not-a-date",
		BrokerPrice: "-1",
	}

	errors, _, _ := validateBrokerRateChartRequest(&req)
	for _, field := range []string{
		"date",
		"client_id",
		"product_id",
		"loading_point_id",
		"unloading_point_id",
		"broker_price",
	} {
		if errors[field] == "" {
			t.Errorf("expected a validation error for %q", field)
		}
	}
}

func TestValidateBrokerRateChartRequestRejectsNonFinitePrice(t *testing.T) {
	for _, value := range []string{"NaN", "+Inf", "-Inf"} {
		req := brokerRateChartRequest{
			Date:             "2026-12-08",
			ClientID:         1,
			ProductID:        2,
			LoadingPointID:   3,
			UnloadingPointID: 4,
			BrokerPrice:      value,
		}

		if errors, _, _ := validateBrokerRateChartRequest(&req); errors["broker_price"] == "" {
			t.Errorf("expected a validation error for broker price %q", value)
		}
	}
}
