package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupBrokerRateChartRoutes(api fiber.Router, db *gorm.DB) {
	rates := api.Group("/broker-rate-charts", middleware.AuthMiddleware(db))

	rates.Get("/lookups", middleware.RequireAnyPermission(
		"broker-rate-chart.view",
		"broker-rate-chart.create",
		"broker-rate-chart.edit",
	), func(c *fiber.Ctx) error {
		return handlers.GetBrokerRateChartLookups(c, db)
	})
	rates.Get("/", middleware.RequireResourcePermission("broker-rate-chart", "view"), func(c *fiber.Ctx) error {
		return handlers.GetBrokerRateCharts(c, db)
	})
	rates.Get("/:id", middleware.RequireResourcePermission("broker-rate-chart", "view"), func(c *fiber.Ctx) error {
		return handlers.GetBrokerRateChart(c, db)
	})
	rates.Post("/", middleware.RequireResourcePermission("broker-rate-chart", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateBrokerRateChart(c, db)
	})
	rates.Put("/:id", middleware.RequireResourcePermission("broker-rate-chart", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateBrokerRateChart(c, db)
	})
	rates.Delete("/:id", middleware.RequireResourcePermission("broker-rate-chart", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteBrokerRateChart(c, db)
	})
}
