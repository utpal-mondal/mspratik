package handlers

import "testing"

func TestValidateExtraFuelCashRequest(t *testing.T) {
	fuelAdvance := 125.5
	req := extraFuelCashRequest{
		GRChallanNo: "MANUAL-123",
		Date:        "2026-12-03",
		FuelAdvance: &fuelAdvance,
	}
	date, fieldErrors := validateExtraFuelCashRequest(&req)
	if len(fieldErrors) != 0 {
		t.Fatalf("expected valid entry with a manual challan number, got errors: %v", fieldErrors)
	}
	if date.Format("2006-01-02") != req.Date {
		t.Fatalf("expected entry date %q, got %q", req.Date, date.Format("2006-01-02"))
	}
}

func TestValidateExtraFuelCashRequestRequiresManualChallanDateAndValue(t *testing.T) {
	_, fieldErrors := validateExtraFuelCashRequest(&extraFuelCashRequest{})
	for _, field := range []string{"gr_challan_no", "date", "fuel_qty"} {
		if fieldErrors[field] == "" {
			t.Errorf("expected a validation error for %q", field)
		}
	}
	if fieldErrors["trip_id"] != "" {
		t.Fatal("an unselected trip should not be validated as an error")
	}
}

func TestValidateExtraFuelCashRequestDoesNotRequireManualChallanWhenTripSelected(t *testing.T) {
	tripID := uint(5)
	fuelQty := 20.5
	req := extraFuelCashRequest{
		TripID:  &tripID,
		Date:    "2026-12-03",
		FuelQty: &fuelQty,
	}
	if _, fieldErrors := validateExtraFuelCashRequest(&req); len(fieldErrors) != 0 {
		t.Fatalf("expected selected trip to satisfy challan requirement, got errors: %v", fieldErrors)
	}
}

func TestValidateExtraFuelCashRequestRejectsNegativeValues(t *testing.T) {
	cashAdvance := -1.0
	req := extraFuelCashRequest{
		Date:        "2026-12-03",
		CashAdvance: &cashAdvance,
	}
	_, fieldErrors := validateExtraFuelCashRequest(&req)
	if fieldErrors["cash_advance"] == "" {
		t.Fatal("expected a validation error for negative cash advance")
	}
}
