package handlers

import "testing"

func TestValidateGPSRequestRequiresGPSIDAndActivationDate(t *testing.T) {
	_, fieldErrors := validateGPSRequest(&gpsRequest{})
	for _, field := range []string{"gps_id", "activation_date"} {
		if fieldErrors[field] == "" {
			t.Errorf("expected a validation error for %q", field)
		}
	}
}

func TestValidateGPSRequestAcceptsAndTrimsValidInput(t *testing.T) {
	req := gpsRequest{
		GPSID:          "  00123  ",
		ActivationDate: "2026-11-30",
		Vendor:         "  Vendor A  ",
	}
	activationDate, fieldErrors := validateGPSRequest(&req)
	if len(fieldErrors) != 0 {
		t.Fatalf("expected valid GPS details, got errors: %v", fieldErrors)
	}
	if req.GPSID != "00123" {
		t.Errorf("GPS ID = %q, want trimmed value", req.GPSID)
	}
	if req.Vendor != "Vendor A" {
		t.Errorf("vendor = %q, want trimmed value", req.Vendor)
	}
	if got := activationDate.Format("2006-01-02"); got != req.ActivationDate {
		t.Errorf("activation date = %q, want %q", got, req.ActivationDate)
	}
}

func TestValidateGPSRequestRejectsNonNumericGPSID(t *testing.T) {
	for _, gpsID := range []string{"GPS123", "123-4", "１２３"} {
		t.Run(gpsID, func(t *testing.T) {
			_, fieldErrors := validateGPSRequest(&gpsRequest{
				GPSID:          gpsID,
				ActivationDate: "2026-11-30",
			})
			if fieldErrors["gps_id"] == "" {
				t.Errorf("expected a validation error for GPS ID %q", gpsID)
			}
		})
	}
}
