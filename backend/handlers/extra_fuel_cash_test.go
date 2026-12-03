package handlers

import "testing"

func TestValidateExtraFuelCashRequest(t *testing.T) {
	req := extraFuelCashRequest{
		GRChallanNo: "MANUAL-123",
	}
	date, fieldErrors := validateExtraFuelCashRequest(&req)
	if len(fieldErrors) != 0 {
		t.Fatalf("expected manual challan to be the only required field, got errors: %v", fieldErrors)
	}
	if date.IsZero() {
		t.Fatal("expected an empty date to default to today")
	}
}

func TestValidateExtraFuelCashRequestRequiresOnlyManualChallanWhenNoTrip(t *testing.T) {
	_, fieldErrors := validateExtraFuelCashRequest(&extraFuelCashRequest{})
	if fieldErrors["gr_challan_no"] == "" {
		t.Fatal("expected a validation error for a missing manual challan number")
	}
	if fieldErrors["trip_id"] != "" {
		t.Fatal("an unselected trip should not be validated as an error")
	}
	if fieldErrors["date"] != "" || fieldErrors["fuel_qty"] != "" {
		t.Fatal("date and fuel values should be optional")
	}
}

func TestValidateExtraFuelCashRequestDoesNotRequireManualChallanWhenTripSelected(t *testing.T) {
	tripID := uint(5)
	req := extraFuelCashRequest{
		TripID: &tripID,
	}
	if _, fieldErrors := validateExtraFuelCashRequest(&req); len(fieldErrors) != 0 {
		t.Fatalf("expected challan to be the only required selection, got errors: %v", fieldErrors)
	}
}

func TestValidateExtraFuelCashRequestRejectsNegativeValues(t *testing.T) {
	cashAdvance := -1.0
	req := extraFuelCashRequest{
		GRChallanNo: "MANUAL-123",
		Date:        "2026-12-03",
		CashAdvance: &cashAdvance,
	}
	_, fieldErrors := validateExtraFuelCashRequest(&req)
	if fieldErrors["cash_advance"] == "" {
		t.Fatal("expected a validation error for negative cash advance")
	}
}
