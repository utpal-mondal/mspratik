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

type brokerRateChartRequest struct {
	Date             string `json:"date"`
	ClientID         uint   `json:"client_id"`
	ProductID        uint   `json:"product_id"`
	LoadingPointID   uint   `json:"loading_point_id"`
	UnloadingPointID uint   `json:"unloading_point_id"`
	BrokerPrice      string `json:"broker_price"`
}

func validateBrokerRateChartRequest(req *brokerRateChartRequest) (map[string]string, time.Time, float64) {
	errors := map[string]string{}

	dateValue, err := time.Parse("2006-01-02", strings.TrimSpace(req.Date))
	if err != nil {
		errors["date"] = "Enter a valid date"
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

	price, err := strconv.ParseFloat(strings.TrimSpace(req.BrokerPrice), 64)
	if err != nil || math.IsNaN(price) || math.IsInf(price, 0) || price < 0 {
		errors["broker_price"] = "Enter a valid non-negative broker price"
	}

	return errors, dateValue, price
}

func brokerRateChartScoped(query *gorm.DB, companyID *uint) *gorm.DB {
	if companyID != nil {
		return query.Where("company_id = ?", *companyID)
	}
	return query
}

func validateBrokerRateChartReferences(
	db *gorm.DB,
	companyID *uint,
	req brokerRateChartRequest,
) (map[string]string, error) {
	errors := map[string]string{}
	clientQuery := brokerRateChartScoped(db.Model(&models.Client{}), companyID)
	productQuery := brokerRateChartScoped(db.Model(&models.Product{}), companyID)
	checks := []struct {
		field string
		id    uint
		query *gorm.DB
	}{
		{field: "client_id", id: req.ClientID, query: clientQuery},
		{field: "product_id", id: req.ProductID, query: productQuery},
		{field: "loading_point_id", id: req.LoadingPointID, query: db.Model(&models.LoadingPoint{})},
		{field: "unloading_point_id", id: req.UnloadingPointID, query: db.Model(&models.UnloadingPoint{})},
	}

	for _, check := range checks {
		var count int64
		if err := check.query.Where("id = ?", check.id).Count(&count).Error; err != nil {
			return nil, err
		}
		if count == 0 {
			errors[check.field] = "Select a valid option"
		}
	}
	return errors, nil
}

func brokerRateChartPreload(query *gorm.DB) *gorm.DB {
	return query.
		Preload("Client").
		Preload("Product").
		Preload("LoadingPoint").
		Preload("UnloadingPoint")
}

func GetBrokerRateChartLookups(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}

	clients := make([]tripLookupOption, 0)
	if err := brokerRateChartScoped(db.Model(&models.Client{}), authUser.CompanyID).
		Select("id, client_name AS name").Order("client_name ASC").Find(&clients).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch broker rate chart options",
		})
	}

	products := make([]tripLookupOption, 0)
	if err := brokerRateChartScoped(db.Model(&models.Product{}), authUser.CompanyID).
		Select("id, name").Order("name ASC").Find(&products).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch broker rate chart options",
		})
	}

	loadingPoints := make([]tripLookupOption, 0)
	if err := db.Model(&models.LoadingPoint{}).
		Select("id, name").Order("name ASC").Find(&loadingPoints).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch broker rate chart options",
		})
	}

	unloadingPoints := make([]tripLookupOption, 0)
	if err := db.Model(&models.UnloadingPoint{}).
		Select("id, name").Order("name ASC").Find(&unloadingPoints).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch broker rate chart options",
		})
	}

	return c.JSON(fiber.Map{
		"status": "success",
		"data": fiber.Map{
			"clients":          clients,
			"products":         products,
			"loading_points":   loadingPoints,
			"unloading_points": unloadingPoints,
		},
	})
}

func GetBrokerRateCharts(c *fiber.Ctx, db *gorm.DB) error {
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

	query := brokerRateChartScoped(db.Model(&models.BrokerRateChart{}), authUser.CompanyID)
	if search := strings.TrimSpace(c.Query("query")); search != "" {
		like := "%" + search + "%"
		clients := brokerRateChartScoped(db.Model(&models.Client{}), authUser.CompanyID).
			Select("id").Where("client_name LIKE ?", like)
		products := brokerRateChartScoped(db.Model(&models.Product{}), authUser.CompanyID).
			Select("id").Where("name LIKE ?", like)
		loadingPoints := db.Model(&models.LoadingPoint{}).Select("id").Where("name LIKE ?", like)
		unloadingPoints := db.Model(&models.UnloadingPoint{}).Select("id").Where("name LIKE ?", like)
		query = query.Where(
			"(client_id IN (?) OR product_id IN (?) OR loading_point_id IN (?) OR unloading_point_id IN (?) OR CAST(broker_price AS CHAR) LIKE ?)",
			clients, products, loadingPoints, unloadingPoints, like,
		)
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to count broker rate charts",
		})
	}

	var entries []models.BrokerRateChart
	if err := brokerRateChartPreload(query).
		Order("date DESC").Order("id DESC").
		Offset((page - 1) * limit).Limit(limit).Find(&entries).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch broker rate charts",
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

func GetBrokerRateChart(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid broker rate chart id",
		})
	}

	var entry models.BrokerRateChart
	if err := brokerRateChartPreload(brokerRateChartScoped(db, authUser.CompanyID)).
		First(&entry, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Broker rate chart not found",
			})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to fetch broker rate chart",
		})
	}
	return c.JSON(fiber.Map{"status": "success", "data": entry})
}

func saveBrokerRateChart(c *fiber.Ctx, db *gorm.DB, entry *models.BrokerRateChart, isCreate bool) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}

	var req brokerRateChartRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid request body",
		})
	}
	errors, dateValue, price := validateBrokerRateChartRequest(&req)
	if len(errors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"status": "fail", "errors": errors})
	}

	referenceErrors, err := validateBrokerRateChartReferences(db, authUser.CompanyID, req)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to validate broker rate chart options",
		})
	}
	if len(referenceErrors) > 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"status": "fail", "errors": referenceErrors})
	}

	now := time.Now()
	if isCreate {
		entry.CompanyID = authUser.CompanyID
		entry.CreatedBy = int64(authUser.ID)
		entry.CreatedAt = &now
	}
	entry.Date = dateValue
	entry.ClientID = req.ClientID
	entry.ProductID = req.ProductID
	entry.LoadingPointID = req.LoadingPointID
	entry.UnloadingPointID = req.UnloadingPointID
	entry.BrokerPrice = price
	entry.UpdatedAt = &now

	if isCreate {
		if err := db.Create(entry).Error; err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"status": "fail", "message": "Failed to create broker rate chart",
			})
		}
	} else if err := db.Save(entry).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to update broker rate chart",
		})
	}

	if err := brokerRateChartPreload(db).First(entry, entry.ID).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Broker rate chart was saved but could not be reloaded",
		})
	}

	status := fiber.StatusOK
	if isCreate {
		status = fiber.StatusCreated
	}
	return c.Status(status).JSON(fiber.Map{"status": "success", "data": entry})
}

func CreateBrokerRateChart(c *fiber.Ctx, db *gorm.DB) error {
	return saveBrokerRateChart(c, db, &models.BrokerRateChart{}, true)
}

func UpdateBrokerRateChart(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid broker rate chart id",
		})
	}

	var entry models.BrokerRateChart
	if err := brokerRateChartScoped(db, authUser.CompanyID).First(&entry, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Broker rate chart not found",
			})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to load broker rate chart",
		})
	}
	return saveBrokerRateChart(c, db, &entry, false)
}

func DeleteBrokerRateChart(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid broker rate chart id",
		})
	}

	var entry models.BrokerRateChart
	if err := brokerRateChartScoped(db, authUser.CompanyID).First(&entry, id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"status": "fail", "message": "Broker rate chart not found",
			})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to load broker rate chart",
		})
	}
	if err := db.Delete(&entry).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to delete broker rate chart",
		})
	}
	return c.JSON(fiber.Map{
		"status": "success", "message": "Broker rate chart deleted successfully",
	})
}
