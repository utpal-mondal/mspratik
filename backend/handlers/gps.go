package handlers

import (
	"errors"
	"log"
	"strconv"
	"strings"
	"time"

	"wms-backend/models"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type gpsRequest struct {
	GPSID          string `json:"gps_id"`
	ActivationDate string `json:"activation_date"`
	Vendor         string `json:"vendor"`
}

func validateGPSRequest(req *gpsRequest) (time.Time, map[string]string) {
	fieldErrors := make(map[string]string)
	req.GPSID = strings.TrimSpace(req.GPSID)
	req.Vendor = strings.TrimSpace(req.Vendor)

	if req.GPSID == "" {
		fieldErrors["gps_id"] = "GPS ID is required"
	} else if len(req.GPSID) > 100 {
		fieldErrors["gps_id"] = "GPS ID must be 100 characters or fewer"
	} else if !containsOnlyDigits(req.GPSID) {
		fieldErrors["gps_id"] = "GPS ID must contain numbers only"
	}
	if len(req.Vendor) > 100 {
		fieldErrors["vendor"] = "Vendor must be 100 characters or fewer"
	}

	activationDate, err := time.Parse("2006-01-02", strings.TrimSpace(req.ActivationDate))
	if err != nil {
		fieldErrors["activation_date"] = "A valid activation date is required"
	}
	return activationDate, fieldErrors
}

func containsOnlyDigits(value string) bool {
	for _, character := range value {
		if character < '0' || character > '9' {
			return false
		}
	}
	return value != ""
}

func GetGPSList(c *fiber.Ctx, db *gorm.DB) error {
	query := db.Model(&models.GPS{})
	if search := strings.TrimSpace(c.Query("query")); search != "" {
		like := "%" + search + "%"
		query = query.Where("gps_id LIKE ? OR vendor LIKE ?", like, like)
	}

	gpsRecords := make([]models.GPS, 0)
	if err := query.Order("created_at DESC").Order("id DESC").Find(&gpsRecords).Error; err != nil {
		log.Printf("Failed to fetch GPS records: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch GPS records",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "data": gpsRecords})
}

func GetGPS(c *fiber.Ctx, db *gorm.DB) error {
	gpsID, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil || gpsID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid GPS record id",
		})
	}

	var gpsRecord models.GPS
	if err := db.First(&gpsRecord, gpsID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "GPS record not found",
			})
		}
		log.Printf("Failed to fetch GPS record %d: %v", gpsID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch GPS record",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "data": gpsRecord})
}

func CreateGPS(c *fiber.Ctx, db *gorm.DB) error {
	var req gpsRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid request body",
		})
	}
	activationDate, fieldErrors := validateGPSRequest(&req)
	if len(fieldErrors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "errors": fieldErrors,
		})
	}

	gpsRecord := models.GPS{
		GPSID:          req.GPSID,
		ActivationDate: activationDate,
		Vendor:         req.Vendor,
		Status:         1,
	}
	if err := db.Create(&gpsRecord).Error; err != nil {
		log.Printf("Failed to create GPS record: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to create GPS record",
		})
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"status": "success", "data": gpsRecord,
	})
}

func UpdateGPS(c *fiber.Ctx, db *gorm.DB) error {
	gpsID, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil || gpsID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid GPS record id",
		})
	}

	var gpsRecord models.GPS
	if err := db.First(&gpsRecord, gpsID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "GPS record not found",
			})
		}
		log.Printf("Failed to load GPS record %d for update: %v", gpsID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to load GPS record",
		})
	}

	var req gpsRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid request body",
		})
	}
	activationDate, fieldErrors := validateGPSRequest(&req)
	if len(fieldErrors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "errors": fieldErrors,
		})
	}

	if err := db.Model(&gpsRecord).Updates(map[string]interface{}{
		"gps_id":          req.GPSID,
		"activation_date": activationDate,
		"vendor":          req.Vendor,
	}).Error; err != nil {
		log.Printf("Failed to update GPS record %d: %v", gpsID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to update GPS record",
		})
	}
	if err := db.First(&gpsRecord, gpsID).Error; err != nil {
		log.Printf("Failed to reload updated GPS record %d: %v", gpsID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to load updated GPS record",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "data": gpsRecord})
}

func DeleteGPS(c *fiber.Ctx, db *gorm.DB) error {
	gpsID, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil || gpsID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid GPS record id",
		})
	}

	result := db.Delete(&models.GPS{}, gpsID)
	if result.Error != nil {
		log.Printf("Failed to delete GPS record %d: %v", gpsID, result.Error)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to delete GPS record",
		})
	}
	if result.RowsAffected == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"status": "fail", "message": "GPS record not found",
		})
	}
	return c.JSON(fiber.Map{
		"status": "success", "message": "GPS record deleted successfully",
	})
}
