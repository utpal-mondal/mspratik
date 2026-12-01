package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupDeleteCheckRoutes(api fiber.Router, db *gorm.DB) {
	api.Get("/delete-check/:resource/:id", middleware.AuthMiddleware(db), func(c *fiber.Ctx) error {
		return handlers.CheckDeleteAvailability(c, db)
	})
}
