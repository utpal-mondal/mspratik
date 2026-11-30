package handlers

import (
	"testing"
)

func TestGenerateRandomFolioNumberReturnsSixDigitsWithoutLeadingZero(t *testing.T) {
	for i := 0; i < 100; i++ {
		number, err := generateRandomFolioNumber()
		if err != nil {
			t.Fatal(err)
		}
		if len(number) != 6 || number[0] == '0' {
			t.Fatalf("generated folio number %q should be six digits without a leading zero", number)
		}
		for _, digit := range number {
			if digit < '0' || digit > '9' {
				t.Fatalf("generated folio number %q contains a non-digit", number)
			}
		}
	}
}

func TestValidateFolioRequestRequiresBranchFolioDateAndType(t *testing.T) {
	_, errors := validateFolioRequest(&folioRequest{})
	for _, field := range []string{"branch_id", "folio_no", "date", "folio_type"} {
		if errors[field] == "" {
			t.Errorf("expected a validation error for %q", field)
		}
	}
	if errors["amount"] != "" || errors["bank_payment"] != "" {
		t.Fatal("amount and bank payment should be optional")
	}
}

func TestValidateFolioRequestAcceptsRequiredFields(t *testing.T) {
	req := folioRequest{
		BranchID:  2,
		FolioNo:   "FOL-20261127-125673",
		Date:      "2026-11-27",
		FolioType: "Normal",
	}
	date, errors := validateFolioRequest(&req)
	if len(errors) != 0 {
		t.Fatalf("expected valid folio details, got errors: %v", errors)
	}
	if req.FolioNo != "FOL-20261127-125673" || date.Format("2006-01-02") != req.Date {
		t.Fatal("expected folio number and date to be preserved")
	}
}

func TestValidateFolioRequestRequiresDateBasedFolioNumber(t *testing.T) {
	for _, folioNo := range []string{"FOL-20261127-100000", "FOL-20261127-999999"} {
		req := folioRequest{
			BranchID:  1,
			FolioNo:   folioNo,
			Date:      "2026-11-27",
			FolioType: "Normal",
		}
		_, fieldErrors := validateFolioRequest(&req)
		if fieldErrors["folio_no"] != "" {
			t.Errorf("expected folio number %q to be accepted, got %q", folioNo, fieldErrors["folio_no"])
		}
	}

	for _, folioNo := range []string{
		"123456", "FOL-20261127-000007", "FOL-20261127-12345",
		"FOL-20261127-1234567", "FOL-20261128123456", "FOL-20261128-123456",
	} {
		req := folioRequest{
			BranchID:  1,
			FolioNo:   folioNo,
			Date:      "2026-11-27",
			FolioType: "Normal",
		}
		_, fieldErrors := validateFolioRequest(&req)
		if fieldErrors["folio_no"] == "" {
			t.Errorf("expected folio number %q to be rejected", folioNo)
		}
	}
}

func TestParseOptionalFolioAmount(t *testing.T) {
	if amount, err := parseOptionalFolioAmount(""); err != nil || amount != nil {
		t.Fatalf("expected empty amount to be optional, got amount %v and error %v", amount, err)
	}
	if amount, err := parseOptionalFolioAmount("1200.50"); err != nil || amount == nil || *amount != 1200.5 {
		t.Fatalf("expected numeric amount, got amount %v and error %v", amount, err)
	}
	for _, input := range []string{"abc", "-1", "NaN", "Inf"} {
		if _, err := parseOptionalFolioAmount(input); err == nil {
			t.Errorf("expected amount %q to be rejected", input)
		}
	}
}
