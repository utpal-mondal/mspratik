package handlers

import (
	"math"
	"strconv"
	"strings"
	"time"

	"wms-backend/models"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type clientRateChartRequest struct {
	FromDate         string `json:"from_date"`
	ToDate           string `json:"to_date"`
	ClientID         uint   `json:"client_id"`
	ProductID        uint   `json:"product_id"`
	LoadingPointID   uint   `json:"loading_point_id"`
	UnloadingPointID uint   `json:"unloading_point_id"`
	ClientPrice      string `json:"client_price"`
}

func validateClientRateChartRequest(req *clientRateChartRequest) (map[string]string, time.Time, time.Time, float64) {
	errors := map[string]string{}

	fromDate, err := time.Parse("2006-01-02", strings.TrimSpace(req.FromDate))
	if err != nil {
		errors["from_date"] = "Enter a valid start date"
	}
	toDate, err := time.Parse("2006-01-02", strings.TrimSpace(req.ToDate))
	if err != nil {
		errors["to_date"] = "Enter a valid end date"
	} else if !fromDate.IsZero() && toDate.Before(fromDate) {
		errors["to_date"] = "End date must be on or after start date"
	}
	if req.ClientID == 0 {
		errors["client_id"] = "Select a client"
	}
	if req.ProductID == 0 {
		errors["product_id"] = "Select a product"
	}
	if req.LoadingPointID == 0 {
		errors["loading_point_id"] = "Select a loading point"
	}
	if req.UnloadingPointID == 0 {
		errors["unloading_point_id"] = "Select an unloading point"
	}

	price, err := strconv.ParseFloat(strings.TrimSpace(req.ClientPrice), 64)
	if err != nil || math.IsNaN(price) || math.IsInf(price, 0) || price < 0 {
		errors["client_price"] = "Enter a valid non-negative price"
	}
	return errors, fromDate, toDate, price
}

func clientRateChartPreload(query *gorm.DB) *gorm.DB {
	return query.
		Preload("Client").
		Preload("Product").
		Preload("LoadingPoint").
		Preload("UnloadingPoint")
}

func GetClientRateChartLookups(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}
	data, err := getRateChartLookupData(db, authUser.CompanyID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch client rate chart options",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "data": data})
}

func GetClientRateCharts(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}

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

	startDate, endDate, dateErrors := parseRateChartDateFilter(c)
	if len(dateErrors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"status": "fail", "errors": dateErrors})
	}

	query := rateChartEntryScoped(db.Model(&models.ClientRateChart{}), db, authUser.CompanyID)
	if startDate != nil {
		query = query.Where("to_date >= ?", *startDate)
	}
	if endDate != nil {
		query = query.Where("from_date <= ?", *endDate)
	}
	if search := strings.TrimSpace(c.Query("query")); search != "" {
		like := "%" + search + "%"
		clients := rateChartScoped(db.Model(&models.Client{}), authUser.CompanyID).
			Select("id").Where("client_name LIKE ?", like)
		products := rateChartScoped(db.Model(&models.Product{}), authUser.CompanyID).
			Select("id").Where("name LIKE ?", like)
		loadingPoints := db.Model(&models.LoadingPoint{}).Select("id").Where("name LIKE ?", like)
		unloadingPoints := db.Model(&models.UnloadingPoint{}).Select("id").Where("name LIKE ?", like)
		query = query.Where(
			"(client_id IN (?) OR product_id IN (?) OR loading_point_id IN (?) OR unloading_point_id IN (?) OR CAST(client_price AS CHAR) LIKE ?)",
			clients, products, loadingPoints, unloadingPoints, like,
		)
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to count client rate charts",
		})
	}

	var entries []models.ClientRateChart
	if err := clientRateChartPreload(query).
		Order("from_date DESC").Order("id DESC").
		Offset((page - 1) * limit).Limit(limit).Find(&entries).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch client rate charts",
		})
	}
	return c.JSON(fiber.Map{
		"status": "success",
		"data":   entries,
		"meta": fiber.Map{
			"total":      total,
			"totalPages": int((total + int64(limit) - 1) / int64(limit)),
			"page":       page,
			"limit":      limit,
		},
	})
}

func GetClientRateChart(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid client rate chart id",
		})
	}

	var entry models.ClientRateChart
	if err := clientRateChartPreload(rateChartEntryScoped(db, db, authUser.CompanyID)).
		First(&entry, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Client rate chart not found",
			})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch client rate chart",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "data": entry})
}

func saveClientRateChart(c *fiber.Ctx, db *gorm.DB, entry *models.ClientRateChart, isCreate bool) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}

	var req clientRateChartRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid request body",
		})
	}
	errors, fromDate, toDate, price := validateClientRateChartRequest(&req)
	if len(errors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"status": "fail", "errors": errors})
	}

	referenceErrors, err := validateRateChartReferences(
		db,
		authUser.CompanyID,
		req.ClientID,
		req.ProductID,
		req.LoadingPointID,
		req.UnloadingPointID,
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to validate client rate chart options",
		})
	}
	if len(referenceErrors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"status": "fail", "errors": referenceErrors})
	}

	now := time.Now()
	if isCreate {
		entry.CreatedBy = int64(authUser.ID)
		entry.CreatedAt = &now
	}
	entry.FromDate = fromDate
	entry.ToDate = toDate
	entry.ClientID = req.ClientID
	entry.ProductID = req.ProductID
	entry.LoadingPointID = req.LoadingPointID
	entry.UnloadingPointID = req.UnloadingPointID
	entry.ClientPrice = price
	entry.UpdatedAt = &now

	if isCreate {
		if err := db.Create(entry).Error; err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"status": "fail", "message": "Failed to create client rate chart",
			})
		}
	} else if err := db.Save(entry).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to update client rate chart",
		})
	}

	if err := clientRateChartPreload(db).First(entry, entry.ID).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Client rate chart was saved but could not be reloaded",
		})
	}

	status := fiber.StatusOK
	if isCreate {
		status = fiber.StatusCreated
	}
	return c.Status(status).JSON(fiber.Map{"status": "success", "data": entry})
}

func CreateClientRateChart(c *fiber.Ctx, db *gorm.DB) error {
	return saveClientRateChart(c, db, &models.ClientRateChart{}, true)
}

func UpdateClientRateChart(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid client rate chart id",
		})
	}

	var entry models.ClientRateChart
	if err := rateChartEntryScoped(db, db, authUser.CompanyID).First(&entry, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Client rate chart not found",
			})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to load client rate chart",
		})
	}
	return saveClientRateChart(c, db, &entry, false)
}

func DeleteClientRateChart(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid client rate chart id",
		})
	}

	var entry models.ClientRateChart
	if err := rateChartEntryScoped(db, db, authUser.CompanyID).First(&entry, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Client rate chart not found",
			})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to load client rate chart",
		})
	}
	if err := rateChartEntryScoped(db.Unscoped(), db, authUser.CompanyID).Delete(&entry).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to delete client rate chart",
		})
	}
	return c.JSON(fiber.Map{
		"status": "success", "message": "Client rate chart deleted successfully",
	})
}
