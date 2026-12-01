package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupFirmRoutes(api fiber.Router, db *gorm.DB) {
	firms := api.Group("/firms", middleware.AuthMiddleware(db))
	firms.Get("/", middleware.RequireResourcePermission("firm", "view"), func(c *fiber.Ctx) error {
		return handlers.GetFirms(c, db)
	})
	firms.Get("/:id", middleware.RequireResourcePermission("firm", "view"), func(c *fiber.Ctx) error {
		return handlers.GetFirm(c, db)
	})
	firms.Post("/", middleware.RequireResourcePermission("firm", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateFirm(c, db)
	})
	firms.Put("/:id", middleware.RequireResourcePermission("firm", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateFirm(c, db)
	})
	firms.Delete("/:id", middleware.RequireResourcePermission("firm", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteFirm(c, db)
	})
}
