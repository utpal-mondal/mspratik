package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupClientRateChartRoutes(api fiber.Router, db *gorm.DB) {
	rates := api.Group("/client-rate-charts", middleware.AuthMiddleware(db))

	rates.Get("/lookups", middleware.RequireAnyPermission(
		"client-rate-chart.view",
		"client-rate-chart.create",
		"client-rate-chart.edit",
	), func(c *fiber.Ctx) error {
		return handlers.GetClientRateChartLookups(c, db)
	})
	rates.Get("/", middleware.RequireResourcePermission("client-rate-chart", "view"), func(c *fiber.Ctx) error {
		return handlers.GetClientRateCharts(c, db)
	})
	rates.Get("/:id", middleware.RequireResourcePermission("client-rate-chart", "view"), func(c *fiber.Ctx) error {
		return handlers.GetClientRateChart(c, db)
	})
	rates.Post("/", middleware.RequireResourcePermission("client-rate-chart", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateClientRateChart(c, db)
	})
	rates.Put("/:id", middleware.RequireResourcePermission("client-rate-chart", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateClientRateChart(c, db)
	})
	rates.Delete("/:id", middleware.RequireResourcePermission("client-rate-chart", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteClientRateChart(c, db)
	})
}
