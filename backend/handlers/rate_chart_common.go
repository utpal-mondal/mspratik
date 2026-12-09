package handlers

import (
	"strings"
	"time"

	"wms-backend/models"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func rateChartScoped(query *gorm.DB, companyID *uint) *gorm.DB {
	if companyID != nil {
		return query.Where("company_id = ?", *companyID)
	}
	return query
}

func rateChartEntryScoped(query, db *gorm.DB, companyID *uint) *gorm.DB {
	if companyID != nil {
		clients := db.Model(&models.Client{}).
			Where("company_id = ?", *companyID).
			Select("id")
		return query.Where("client_id IN (?)", clients)
	}
	return query
}

func getRateChartLookupData(db *gorm.DB, companyID *uint) (fiber.Map, error) {
	clients := make([]tripLookupOption, 0)
	if err := rateChartScoped(db.Model(&models.Client{}), companyID).
		Select("id, client_name AS name").Order("client_name ASC").Find(&clients).Error; err != nil {
		return nil, err
	}

	products := make([]tripLookupOption, 0)
	if err := rateChartScoped(db.Model(&models.Product{}), companyID).
		Select("id, name").Order("name ASC").Find(&products).Error; err != nil {
		return nil, err
	}

	loadingPoints := make([]tripLookupOption, 0)
	if err := db.Model(&models.LoadingPoint{}).
		Select("id, name").Order("name ASC").Find(&loadingPoints).Error; err != nil {
		return nil, err
	}

	unloadingPoints := make([]tripLookupOption, 0)
	if err := db.Model(&models.UnloadingPoint{}).
		Select("id, name").Order("name ASC").Find(&unloadingPoints).Error; err != nil {
		return nil, err
	}

	return fiber.Map{
		"clients":          clients,
		"products":         products,
		"loading_points":   loadingPoints,
		"unloading_points": unloadingPoints,
	}, nil
}

func validateRateChartReferences(
	db *gorm.DB,
	companyID *uint,
	clientID uint,
	productID uint,
	loadingPointID uint,
	unloadingPointID uint,
) (map[string]string, error) {
	errors := map[string]string{}
	checks := []struct {
		field string
		id    uint
		query *gorm.DB
	}{
		{field: "client_id", id: clientID, query: rateChartScoped(db.Model(&models.Client{}), companyID)},
		{field: "product_id", id: productID, query: rateChartScoped(db.Model(&models.Product{}), companyID)},
		{field: "loading_point_id", id: loadingPointID, query: db.Model(&models.LoadingPoint{})},
		{field: "unloading_point_id", id: unloadingPointID, query: db.Model(&models.UnloadingPoint{})},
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

func parseRateChartDateFilter(c *fiber.Ctx) (*time.Time, *time.Time, map[string]string) {
	return parseRateChartDateRange(c.Query("start_date"), c.Query("end_date"))
}

func parseRateChartDateRange(startValue, endValue string) (*time.Time, *time.Time, map[string]string) {
	errors := map[string]string{}
	var startDate, endDate *time.Time

	for _, field := range []struct {
		name   string
		value  string
		target **time.Time
	}{
		{name: "start_date", value: startValue, target: &startDate},
		{name: "end_date", value: endValue, target: &endDate},
	} {
		value := strings.TrimSpace(field.value)
		if value == "" {
			continue
		}
		date, err := time.Parse("2006-01-02", value)
		if err != nil {
			errors[field.name] = "Enter a valid date"
			continue
		}
		*field.target = &date
	}

	if startDate != nil && endDate != nil && startDate.After(*endDate) {
		errors["end_date"] = "End date must be on or after start date"
	}
	return startDate, endDate, errors
}
