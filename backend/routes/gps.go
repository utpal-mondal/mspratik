package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupGPSRoutes(api fiber.Router, db *gorm.DB) {
	gps := api.Group("/gps", middleware.AuthMiddleware(db))
	gps.Get("/", middleware.RequireResourcePermission("gps", "view"), func(c *fiber.Ctx) error {
		return handlers.GetGPSList(c, db)
	})
	gps.Get("/:id", middleware.RequireResourcePermission("gps", "view"), func(c *fiber.Ctx) error {
		return handlers.GetGPS(c, db)
	})
	gps.Post("/", middleware.RequireResourcePermission("gps", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateGPS(c, db)
	})
	gps.Put("/:id", middleware.RequireResourcePermission("gps", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateGPS(c, db)
	})
	gps.Delete("/:id", middleware.RequireResourcePermission("gps", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteGPS(c, db)
	})
}
