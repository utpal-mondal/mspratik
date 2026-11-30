package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupGPSRoutes(api fiber.Router, db *gorm.DB) {
	gps := api.Group("/gps", middleware.AuthMiddleware(db), middleware.RequireCadmin())
	gps.Get("/", func(c *fiber.Ctx) error {
		return handlers.GetGPSList(c, db)
	})
	gps.Get("/:id", func(c *fiber.Ctx) error {
		return handlers.GetGPS(c, db)
	})
	gps.Post("/", func(c *fiber.Ctx) error {
		return handlers.CreateGPS(c, db)
	})
	gps.Put("/:id", func(c *fiber.Ctx) error {
		return handlers.UpdateGPS(c, db)
	})
	gps.Delete("/:id", func(c *fiber.Ctx) error {
		return handlers.DeleteGPS(c, db)
	})
}
