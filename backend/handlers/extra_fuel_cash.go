package handlers

import (
	"errors"
	"log"
	"math"
	"strconv"
	"strings"
	"time"

	"wms-backend/models"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type extraFuelCashRequest struct {
	TripID        *uint    `json:"trip_id"`
	GRChallanNo   string   `json:"gr_challan_no"`
	Date          string   `json:"date"`
	FuelQty       *float64 `json:"fuel_qty"`
	FuelAdvance   *float64 `json:"fuel_advance"`
	PumpID        *uint    `json:"pump_id"`
	VehicleNumber string   `json:"vehicle_number"`
	CashAdvance   *float64 `json:"cash_advance"`
	Remark        string   `json:"remark"`
}

type extraFuelCashEntryResponse struct {
	ID            uint      `json:"id"`
	FolioID       uint      `json:"folio_id"`
	TripID        *uint     `json:"trip_id"`
	GRChallanNo   string    `json:"gr_challan_no"`
	Date          time.Time `json:"date"`
	VehicleNumber string    `json:"vehicle_number"`
	FuelQty       *float64  `json:"fuel_qty"`
	FuelAdvance   *float64  `json:"fuel_advance"`
	PumpID        *uint     `json:"pump_id"`
	PumpName      string    `json:"pump_name"`
	CashAdvance   *float64  `json:"cash_advance"`
	Remark        string    `json:"remark"`
	CreatedAt     time.Time `json:"created_at"`
}

func validateExtraFuelCashRequest(req *extraFuelCashRequest) (time.Time, map[string]string) {
	fieldErrors := map[string]string{}
	if req.TripID != nil && *req.TripID == 0 {
		req.TripID = nil
	}
	req.GRChallanNo = strings.TrimSpace(req.GRChallanNo)
	if req.TripID == nil && req.GRChallanNo == "" {
		fieldErrors["gr_challan_no"] = "GR/Challan No is required when no challan is selected"
	}
	if len(req.GRChallanNo) > 100 {
		fieldErrors["gr_challan_no"] = "GR/Challan No cannot exceed 100 characters"
	}
	req.VehicleNumber = strings.TrimSpace(req.VehicleNumber)
	if len(req.VehicleNumber) > 30 {
		fieldErrors["vehicle_number"] = "Vehicle number cannot exceed 30 characters"
	}
	req.Remark = strings.TrimSpace(req.Remark)

	dateValue := strings.TrimSpace(req.Date)
	if dateValue == "" {
		dateValue = time.Now().Format("2006-01-02")
	}
	entryDate, err := time.Parse("2006-01-02", dateValue)
	if err != nil {
		fieldErrors["date"] = "A valid date is required"
	}

	for field, value := range map[string]*float64{
		"fuel_qty":     req.FuelQty,
		"fuel_advance": req.FuelAdvance,
		"cash_advance": req.CashAdvance,
	} {
		if value != nil && (math.IsNaN(*value) || math.IsInf(*value, 0) || *value < 0) {
			fieldErrors[field] = "Value must be a non-negative number"
		}
	}
	if req.PumpID != nil && *req.PumpID == 0 {
		req.PumpID = nil
	}

	return entryDate, fieldErrors
}

func GetFolioExtraFuelCashEntries(c *fiber.Ctx, db *gorm.DB) error {
	folioID, err := strconv.ParseUint(c.Params("folioId"), 10, 64)
	if err != nil || folioID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid folio id",
		})
	}

	var folio models.Folio
	if err := db.Select("id").First(&folio, folioID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Folio not found",
			})
		}
		log.Printf("Failed to validate folio %d for extra fuel/cash: %v", folioID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch extra fuel and cash entries",
		})
	}

	entries := make([]extraFuelCashEntryResponse, 0)
	err = db.Table("extra_fuel_cash").
		Select(`
			extra_fuel_cash.id, extra_fuel_cash.folio_id, extra_fuel_cash.trip_id,
			COALESCE(NULLIF(extra_fuel_cash.gr_challan_no, ''), trip.gr_challan_no, '') AS gr_challan_no,
			extra_fuel_cash.date,
			COALESCE(NULLIF(extra_fuel_cash.vehicle_number, ''), selected_vehicle.vehicle_number, trip_vehicle.vehicle_number, '') AS vehicle_number,
			extra_fuel_cash.fuel_qty, extra_fuel_cash.fuel_advance,
			extra_fuel_cash.pump_id, COALESCE(pumps.pump_name, '') AS pump_name,
			extra_fuel_cash.cash_advance, extra_fuel_cash.remark, extra_fuel_cash.created_at
		`).
		Joins("LEFT JOIN trip ON trip.id = extra_fuel_cash.trip_id").
		Joins("LEFT JOIN vehicles AS trip_vehicle ON trip_vehicle.id = trip.vehicle_id").
		Joins("LEFT JOIN vehicles AS selected_vehicle ON selected_vehicle.id = extra_fuel_cash.vehicle_id").
		Joins("LEFT JOIN pumps ON pumps.id = extra_fuel_cash.pump_id").
		Where("extra_fuel_cash.folio_id = ?", folioID).
		Order("extra_fuel_cash.date DESC, extra_fuel_cash.id DESC").
		Scan(&entries).Error
	if err != nil {
		log.Printf("Failed to fetch extra fuel/cash entries for folio %d: %v", folioID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch extra fuel and cash entries",
		})
	}

	return c.JSON(fiber.Map{"status": "success", "data": entries})
}

func CreateFolioExtraFuelCashEntry(c *fiber.Ctx, db *gorm.DB) error {
	folioID, err := strconv.ParseUint(c.Params("folioId"), 10, 64)
	if err != nil || folioID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid folio id",
		})
	}

	var req extraFuelCashRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid request body",
		})
	}
	entryDate, fieldErrors := validateExtraFuelCashRequest(&req)
	if len(fieldErrors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "errors": fieldErrors,
		})
	}

	var folio models.Folio
	if err := db.Select("id").First(&folio, folioID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Folio not found",
			})
		}
		log.Printf("Failed to validate folio %d for extra fuel/cash: %v", folioID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to save extra fuel and cash entry",
		})
	}

	var vehicleID *uint
	if req.TripID != nil {
		var trip models.Trip
		if err := db.Select("id", "folio_id", "vehicle_id").Where("folio_id = ?", folioID).
			First(&trip, *req.TripID).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
					"status": "fail", "errors": fiber.Map{"trip_id": "Selected challan does not belong to this folio"},
				})
			}
			log.Printf("Failed to validate trip %d for folio %d: %v", *req.TripID, folioID, err)
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"status": "fail", "message": "Failed to validate selected challan",
			})
		}
		vehicleID = trip.VehicleID
	}

	if req.PumpID != nil {
		var pumpCount int64
		pumpQuery := db.Model(&models.Pump{}).Where("id = ?", *req.PumpID)
		authUser, ok := getAuthUser(c)
		if !ok {
			return fiber.NewError(fiber.StatusForbidden, "Access denied")
		}
		if authUser.CompanyID != nil {
			pumpQuery = pumpQuery.Where("company_id = ?", *authUser.CompanyID)
		}
		if err := pumpQuery.Count(&pumpCount).Error; err != nil {
			log.Printf("Failed to validate pump %d for extra fuel/cash: %v", *req.PumpID, err)
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"status": "fail", "message": "Failed to validate selected pump",
			})
		}
		if pumpCount == 0 {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
				"status": "fail", "errors": fiber.Map{"pump_id": "Selected pump was not found"},
			})
		}
	}
	entry := models.ExtraFuelCashEntry{
		FolioID:       folio.ID,
		TripID:        req.TripID,
		GRChallanNo:   req.GRChallanNo,
		Date:          entryDate,
		FuelQty:       req.FuelQty,
		FuelAdvance:   req.FuelAdvance,
		PumpID:        req.PumpID,
		VehicleNumber: req.VehicleNumber,
		VehicleID:     vehicleID,
		CashAdvance:   req.CashAdvance,
		Remark:        req.Remark,
	}
	if err := db.Create(&entry).Error; err != nil {
		log.Printf("Failed to save extra fuel/cash entry for folio %d: %v", folio.ID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to save extra fuel and cash entry",
		})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"status": "success", "data": entry,
	})
}

func UpdateFolioExtraFuelCashEntry(c *fiber.Ctx, db *gorm.DB) error {
	folioID, err := strconv.ParseUint(c.Params("folioId"), 10, 64)
	if err != nil || folioID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid folio id",
		})
	}
	entryID, err := strconv.ParseUint(c.Params("entryId"), 10, 64)
	if err != nil || entryID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid extra fuel and cash entry id",
		})
	}

	var entry models.ExtraFuelCashEntry
	if err := db.Where("folio_id = ?", folioID).First(&entry, entryID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Extra fuel and cash entry not found",
			})
		}
		log.Printf("Failed to load extra fuel/cash entry %d: %v", entryID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to load extra fuel and cash entry",
		})
	}

	var req extraFuelCashRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid request body",
		})
	}
	entryDate, fieldErrors := validateExtraFuelCashRequest(&req)
	if len(fieldErrors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "errors": fieldErrors,
		})
	}

	var vehicleID *uint
	if req.TripID != nil {
		var trip models.Trip
		if err := db.Select("id", "folio_id", "vehicle_id").Where("folio_id = ?", folioID).
			First(&trip, *req.TripID).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
					"status": "fail", "errors": fiber.Map{"trip_id": "Selected challan does not belong to this folio"},
				})
			}
			log.Printf("Failed to validate trip %d for extra fuel/cash entry %d: %v", *req.TripID, entryID, err)
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"status": "fail", "message": "Failed to validate selected challan",
			})
		}
		vehicleID = trip.VehicleID
	}

	if req.PumpID != nil {
		var pumpCount int64
		pumpQuery := db.Model(&models.Pump{}).Where("id = ?", *req.PumpID)
		authUser, ok := getAuthUser(c)
		if !ok {
			return fiber.NewError(fiber.StatusForbidden, "Access denied")
		}
		if authUser.CompanyID != nil {
			pumpQuery = pumpQuery.Where("company_id = ?", *authUser.CompanyID)
		}
		if err := pumpQuery.Count(&pumpCount).Error; err != nil {
			log.Printf("Failed to validate pump %d for extra fuel/cash entry %d: %v", *req.PumpID, entryID, err)
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"status": "fail", "message": "Failed to validate selected pump",
			})
		}
		if pumpCount == 0 {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
				"status": "fail", "errors": fiber.Map{"pump_id": "Selected pump was not found"},
			})
		}
	}

	entry.TripID = req.TripID
	entry.GRChallanNo = req.GRChallanNo
	entry.Date = entryDate
	entry.FuelQty = req.FuelQty
	entry.FuelAdvance = req.FuelAdvance
	entry.PumpID = req.PumpID
	entry.VehicleNumber = req.VehicleNumber
	entry.VehicleID = vehicleID
	entry.CashAdvance = req.CashAdvance
	entry.Remark = req.Remark
	if err := db.Save(&entry).Error; err != nil {
		log.Printf("Failed to update extra fuel/cash entry %d: %v", entryID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to update extra fuel and cash entry",
		})
	}

	return c.Status(fiber.StatusOK).JSON(fiber.Map{"status": "success", "data": entry})
}
