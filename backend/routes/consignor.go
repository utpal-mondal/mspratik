package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupConsignorRoutes(api fiber.Router, db *gorm.DB) {
	consignors := api.Group("/consignors", middleware.AuthMiddleware(db))
	consignors.Get("/", middleware.RequireResourcePermission("consignor", "view"), func(c *fiber.Ctx) error {
		return handlers.GetConsignors(c, db)
	})
	consignors.Get("/:id", middleware.RequireResourcePermission("consignor", "view"), func(c *fiber.Ctx) error {
		return handlers.GetConsignor(c, db)
	})
	consignors.Post("/", middleware.RequireResourcePermission("consignor", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateConsignor(c, db)
	})
	consignors.Put("/:id", middleware.RequireResourcePermission("consignor", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateConsignor(c, db)
	})
	consignors.Delete("/:id", middleware.RequireResourcePermission("consignor", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteConsignor(c, db)
	})
}
