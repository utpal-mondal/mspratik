package handlers

import (
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"errors"
	"fmt"
	"log"
	"math"
	"math/big"
	"regexp"
	"strconv"
	"strings"
	"time"

	"wms-backend/models"

	"github.com/go-sql-driver/mysql"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var folioNumberPattern = regexp.MustCompile(`^FOL-[0-9]{8}-[1-9][0-9]{5}$`)

var (
	errFolioNumberConflict           = errors.New("folio number is already reserved or exists")
	errFolioHasTrips                 = errors.New("folio has loading entries")
	folioNumberReservationTimeToLive = 30 * time.Minute
)

type folioRequest struct {
	BranchID         uint   `json:"branch_id"`
	FolioNo          string `json:"folio_no"`
	ReservationToken string `json:"folio_number_token"`
	Amount           string `json:"amount"`
	BankPayment      string `json:"bank_payment"`
	Date             string `json:"date"`
	Remark           string `json:"remark"`
	FolioType        string `json:"folio_type"`
}

func GetFolioBranches(c *fiber.Ctx, db *gorm.DB) error {
	var branches []models.Branch
	if err := db.Select("id", "name", "head", "phone_number").Order("name ASC").Find(&branches).Error; err != nil {
		log.Printf("Failed to fetch folio branches: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch branches",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "data": branches})
}

func generateRandomFolioNumber() (string, error) {
	value, err := rand.Int(rand.Reader, big.NewInt(900000))
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%06d", value.Int64()+100000), nil
}

func generateFolioNumberReservationToken() (string, error) {
	randomBytes := make([]byte, 32)
	if _, err := rand.Read(randomBytes); err != nil {
		return "", err
	}
	return hex.EncodeToString(randomBytes), nil
}

func isDuplicateKeyError(err error) bool {
	if errors.Is(err, gorm.ErrDuplicatedKey) {
		return true
	}
	var mysqlError *mysql.MySQLError
	return errors.As(err, &mysqlError) && mysqlError.Number == 1062
}

func reserveRandomFolioNumber(db *gorm.DB, folioDate time.Time) (string, string, error) {
	now := time.Now()
	if err := db.Where("expires_at <= ?", now).
		Delete(&models.FolioNumberReservation{}).Error; err != nil {
		return "", "", err
	}

	for attempt := 0; attempt < 20; attempt++ {
		number, err := generateRandomFolioNumber()
		if err != nil {
			return "", "", err
		}
		folioNo := fmt.Sprintf("FOL-%s-%s", folioDate.Format("20060102"), number)
		token, err := generateFolioNumberReservationToken()
		if err != nil {
			return "", "", err
		}

		err = db.Transaction(func(tx *gorm.DB) error {
			reservation := models.FolioNumberReservation{
				Date:      folioDate,
				FolioNo:   folioNo,
				Token:     token,
				ExpiresAt: now.Add(folioNumberReservationTimeToLive),
				CreatedAt: now,
			}
			if err := tx.Create(&reservation).Error; err != nil {
				return err
			}

			var existingCount int64
			if err := tx.Model(&models.Folio{}).
				Where("date = ? AND folio_no = ?", folioDate, folioNo).
				Count(&existingCount).Error; err != nil {
				return err
			}
			if existingCount > 0 {
				return errFolioNumberConflict
			}
			return nil
		})
		if err == nil {
			return folioNo, token, nil
		}
		if errors.Is(err, errFolioNumberConflict) || isDuplicateKeyError(err) {
			continue
		}
		return "", "", err
	}

	return "", "", errors.New("could not reserve a unique folio number after retries")
}

func parseOptionalFolioAmount(value string) (*float64, error) {
	value = strings.TrimSpace(value)
	if value == "" {
		return nil, nil
	}
	amount, err := strconv.ParseFloat(value, 64)
	if err != nil || math.IsNaN(amount) || math.IsInf(amount, 0) || amount < 0 {
		return nil, errors.New("amount must be a non-negative number")
	}
	return &amount, nil
}

func validateFolioRequest(req *folioRequest) (time.Time, map[string]string) {
	fieldErrors := map[string]string{}
	if req.BranchID == 0 {
		fieldErrors["branch_id"] = "Branch is required"
	}

	req.FolioNo = strings.TrimSpace(req.FolioNo)
	req.ReservationToken = strings.TrimSpace(req.ReservationToken)
	if req.FolioNo == "" {
		fieldErrors["folio_no"] = "Folio number is required"
	} else if !folioNumberPattern.MatchString(req.FolioNo) {
		fieldErrors["folio_no"] = "Folio number must use FOL-YYYYMMDD- followed by a 6-digit number"
	}

	folioDate, err := time.Parse("2006-01-02", strings.TrimSpace(req.Date))
	if err != nil {
		fieldErrors["date"] = "A valid date is required"
	} else if folioNumberPattern.MatchString(req.FolioNo) &&
		req.FolioNo[4:12] != folioDate.Format("20060102") {
		fieldErrors["folio_no"] = "Folio number date must match the selected date"
	}

	req.FolioType = strings.TrimSpace(req.FolioType)
	if req.FolioType != "Normal" && req.FolioType != "Other" {
		fieldErrors["folio_type"] = "Folio type must be Normal or Other"
	}

	return folioDate, fieldErrors
}

func GetFolios(c *fiber.Ctx, db *gorm.DB) error {
	page, _ := strconv.Atoi(c.Query("page", "1"))
	limit, _ := strconv.Atoi(c.Query("limit", "10"))
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 10
	}
	if limit > 100 {
		limit = 100
	}

	query := db.Model(&models.Folio{}).Preload("Branch")
	if search := strings.TrimSpace(c.Query("query")); search != "" {
		like := "%" + search + "%"
		query = query.Where(
			"(folio.folio_no LIKE ? OR EXISTS (SELECT 1 FROM branch WHERE branch.id = folio.branch_id AND branch.name LIKE ?) OR COALESCE(folio.remark, '') LIKE ? OR CAST(folio.amount AS CHAR) LIKE ? OR CAST(folio.bank_payment AS CHAR) LIKE ? OR folio.folio_type LIKE ?)",
			like, like, like, like, like, like,
		)
	}

	var startDate, endDate *time.Time
	for _, filter := range []struct {
		key       string
		operation string
		target    **time.Time
	}{
		{key: "start_date", operation: ">=", target: &startDate},
		{key: "end_date", operation: "<=", target: &endDate},
	} {
		value := strings.TrimSpace(c.Query(filter.key))
		if value == "" {
			continue
		}
		parsed, err := time.Parse("2006-01-02", value)
		if err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
				"status": "fail", "message": filter.key + " must use YYYY-MM-DD format",
			})
		}
		*filter.target = &parsed
		query = query.Where("folio.date "+filter.operation+" ?", value)
	}
	if startDate != nil && endDate != nil && startDate.After(*endDate) {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "start_date cannot be after end_date",
		})
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		log.Printf("Failed to count folios: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch folios",
		})
	}

	var latestDate sql.NullTime
	if err := db.Model(&models.Folio{}).Select("MAX(date)").Scan(&latestDate).Error; err != nil {
		log.Printf("Failed to find latest folio date: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch folios",
		})
	}

	var folios []models.Folio
	if err := query.Select("folio.*, (SELECT COUNT(*) FROM trip WHERE trip.folio_id = folio.id) AS no_of_trips").
		Order("folio.created_at DESC").Order("folio.id DESC").
		Offset((page - 1) * limit).Limit(limit).Find(&folios).Error; err != nil {
		log.Printf("Failed to fetch folios: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch folios",
		})
	}
	totalPages := int((total + int64(limit) - 1) / int64(limit))
	var latestDateValue interface{}
	if latestDate.Valid {
		latestDateValue = latestDate.Time.Format("2006-01-02")
	}
	return c.JSON(fiber.Map{
		"status": "success",
		"data":   folios,
		"meta": fiber.Map{
			"total":       total,
			"totalPages":  totalPages,
			"page":        page,
			"limit":       limit,
			"latest_date": latestDateValue,
		},
	})
}

func GetFolio(c *fiber.Ctx, db *gorm.DB) error {
	folioID, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil || folioID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid folio id",
		})
	}

	var folio models.Folio
	if err := db.Model(&models.Folio{}).
		Select("folio.*, (SELECT COUNT(*) FROM trip WHERE trip.folio_id = folio.id) AS no_of_trips").
		Preload("Branch").First(&folio, folioID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Folio not found",
			})
		}
		log.Printf("Failed to fetch folio %d: %v", folioID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch folio",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "data": folio})
}

func GetNextFolioNumber(c *fiber.Ctx, db *gorm.DB) error {
	dateValue := strings.TrimSpace(c.Query("date"))
	if dateValue == "" {
		dateValue = time.Now().Format("2006-01-02")
	}
	folioDate, err := time.Parse("2006-01-02", dateValue)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "errors": fiber.Map{"date": "A valid date is required"},
		})
	}

	folioNo, reservationToken, err := reserveRandomFolioNumber(db, folioDate)
	if err != nil {
		log.Printf("Failed to reserve random folio number: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to reserve folio number",
		})
	}
	return c.JSON(fiber.Map{
		"status": "success",
		"data": fiber.Map{
			"folio_no": folioNo, "reservation_token": reservationToken,
		},
	})
}

func CreateFolio(c *fiber.Ctx, db *gorm.DB) error {
	var req folioRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid request body",
		})
	}
	folioDate, fieldErrors := validateFolioRequest(&req)
	amount, err := parseOptionalFolioAmount(req.Amount)
	if err != nil {
		fieldErrors["amount"] = err.Error()
	}
	bankPayment, err := parseOptionalFolioAmount(req.BankPayment)
	if err != nil {
		fieldErrors["bank_payment"] = err.Error()
	}
	if len(fieldErrors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"status": "fail", "errors": fieldErrors})
	}

	var branch models.Branch
	if err := db.First(&branch, req.BranchID).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
				"status": "fail", "errors": fiber.Map{"branch_id": "Selected branch was not found"},
			})
		}
		log.Printf("Failed to validate folio branch %d: %v", req.BranchID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to validate selected branch",
		})
	}

	folio := models.Folio{
		BranchID:    req.BranchID,
		FolioNo:     req.FolioNo,
		Amount:      amount,
		BankPayment: bankPayment,
		Date:        folioDate,
		Remark:      strings.TrimSpace(req.Remark),
		FolioType:   req.FolioType,
	}
	err = db.Transaction(func(tx *gorm.DB) error {
		var reservation models.FolioNumberReservation
		now := time.Now()
		reservationIsValid := false
		if req.ReservationToken != "" {
			err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
				Where("token = ?", req.ReservationToken).
				First(&reservation).Error
			if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
				return err
			}
			reservationIsValid = err == nil &&
				reservation.Date.Format("2006-01-02") == folioDate.Format("2006-01-02") &&
				reservation.FolioNo == req.FolioNo &&
				reservation.ExpiresAt.After(now)
		}
		if !reservationIsValid {
			if err := tx.Where(
				"date = ? AND folio_no = ? AND expires_at <= ?",
				folioDate, req.FolioNo, now,
			).Delete(&models.FolioNumberReservation{}).Error; err != nil {
				return err
			}
			token, err := generateFolioNumberReservationToken()
			if err != nil {
				return err
			}
			reservation = models.FolioNumberReservation{
				Date:      folioDate,
				FolioNo:   req.FolioNo,
				Token:     token,
				ExpiresAt: now.Add(folioNumberReservationTimeToLive),
				CreatedAt: now,
			}
			if err := tx.Create(&reservation).Error; err != nil {
				if isDuplicateKeyError(err) {
					return errFolioNumberConflict
				}
				return err
			}
		}

		var existingCount int64
		if err := tx.Model(&models.Folio{}).
			Where("date = ? AND folio_no = ?", folioDate, req.FolioNo).
			Count(&existingCount).Error; err != nil {
			return err
		}
		if existingCount > 0 {
			return errFolioNumberConflict
		}
		if err := tx.Create(&folio).Error; err != nil {
			if isDuplicateKeyError(err) {
				return errFolioNumberConflict
			}
			return err
		}
		return tx.Delete(&reservation).Error
	})
	if err != nil {
		if errors.Is(err, errFolioNumberConflict) || isDuplicateKeyError(err) {
			return c.Status(fiber.StatusConflict).JSON(fiber.Map{
				"status": "fail",
				"errors": fiber.Map{"folio_no": "This folio number is already used or reserved; choose another number"},
			})
		}
		log.Printf("Failed to create folio: %v", err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to create folio",
		})
	}
	if err := db.Preload("Branch").First(&folio, folio.ID).Error; err != nil {
		log.Printf("Failed to load created folio %d: %v", folio.ID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Folio created but failed to load its details",
		})
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"status": "success", "data": folio})
}

func UpdateFolio(c *fiber.Ctx, db *gorm.DB) error {
	folioID, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil || folioID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid folio id",
		})
	}

	var folio models.Folio
	if err := db.First(&folio, folioID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Folio not found",
			})
		}
		log.Printf("Failed to load folio %d for update: %v", folioID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to load folio",
		})
	}

	var req folioRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid request body",
		})
	}
	if strings.TrimSpace(req.FolioNo) != folio.FolioNo {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail",
			"errors": fiber.Map{"folio_no": "Folio number cannot be changed"},
		})
	}
	folioDate, fieldErrors := validateFolioRequest(&req)
	amount, err := parseOptionalFolioAmount(req.Amount)
	if err != nil {
		fieldErrors["amount"] = err.Error()
	}
	bankPayment, err := parseOptionalFolioAmount(req.BankPayment)
	if err != nil {
		fieldErrors["bank_payment"] = err.Error()
	}
	if len(fieldErrors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "errors": fieldErrors,
		})
	}

	var branch models.Branch
	if err := db.First(&branch, req.BranchID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
				"status": "fail", "errors": fiber.Map{"branch_id": "Selected branch was not found"},
			})
		}
		log.Printf("Failed to validate folio branch %d: %v", req.BranchID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to validate selected branch",
		})
	}

	err = db.Transaction(func(tx *gorm.DB) error {
		var existingCount int64
		if err := tx.Model(&models.Folio{}).
			Where("date = ? AND folio_no = ? AND id <> ?", folioDate, req.FolioNo, folioID).
			Count(&existingCount).Error; err != nil {
			return err
		}
		if existingCount > 0 {
			return errFolioNumberConflict
		}

		var reservationCount int64
		if err := tx.Model(&models.FolioNumberReservation{}).
			Where("date = ? AND folio_no = ? AND expires_at > ?", folioDate, req.FolioNo, time.Now()).
			Count(&reservationCount).Error; err != nil {
			return err
		}
		if reservationCount > 0 {
			return errFolioNumberConflict
		}

		return tx.Model(&folio).Updates(map[string]interface{}{
			"branch_id":    req.BranchID,
			"folio_no":     req.FolioNo,
			"amount":       amount,
			"bank_payment": bankPayment,
			"date":         folioDate,
			"remark":       strings.TrimSpace(req.Remark),
			"folio_type":   req.FolioType,
		}).Error
	})
	if err != nil {
		if errors.Is(err, errFolioNumberConflict) || isDuplicateKeyError(err) {
			return c.Status(fiber.StatusConflict).JSON(fiber.Map{
				"status": "fail",
				"errors": fiber.Map{"folio_no": "This folio number is already used or reserved; choose another number"},
			})
		}
		log.Printf("Failed to update folio %d: %v", folioID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to update folio",
		})
	}

	if err := db.Model(&models.Folio{}).
		Select("folio.*, (SELECT COUNT(*) FROM trip WHERE trip.folio_id = folio.id) AS no_of_trips").
		Preload("Branch").First(&folio, folioID).Error; err != nil {
		log.Printf("Failed to reload updated folio %d: %v", folioID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to load updated folio",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "data": folio})
}

func DeleteFolio(c *fiber.Ctx, db *gorm.DB) error {
	folioID, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil || folioID == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid folio id",
		})
	}

	err = db.Transaction(func(tx *gorm.DB) error {
		var folio models.Folio
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			First(&folio, folioID).Error; err != nil {
			return err
		}

		var tripCount int64
		if err := tx.Model(&models.Trip{}).
			Where("folio_id = ?", folioID).Count(&tripCount).Error; err != nil {
			return err
		}
		if tripCount > 0 {
			return errFolioHasTrips
		}
		return tx.Delete(&folio).Error
	})
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"status": "fail", "message": "Folio not found",
		})
	}
	if errors.Is(err, errFolioHasTrips) {
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{
			"status": "fail", "message": "Cannot delete a folio that has loading entries",
		})
	}
	if err != nil {
		log.Printf("Failed to delete folio %d: %v", folioID, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to delete folio",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "message": "Folio deleted successfully"})
}
