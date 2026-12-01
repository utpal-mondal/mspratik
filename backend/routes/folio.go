package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupFolioRoutes(api fiber.Router, db *gorm.DB) {
	folios := api.Group("/folios", middleware.AuthMiddleware(db))
	folios.Get("/branches", middleware.RequireAnyPermission("folio.create", "folio.edit"), func(c *fiber.Ctx) error {
		return handlers.GetFolioBranches(c, db)
	})
	folios.Get("/", middleware.RequireResourcePermission("folio", "view"), func(c *fiber.Ctx) error {
		return handlers.GetFolios(c, db)
	})
	folios.Get("/next-number", middleware.RequireResourcePermission("folio", "create"), func(c *fiber.Ctx) error {
		return handlers.GetNextFolioNumber(c, db)
	})
	folios.Get("/:id", middleware.RequireResourcePermission("folio", "view"), func(c *fiber.Ctx) error {
		return handlers.GetFolio(c, db)
	})
	folios.Post("/", middleware.RequireResourcePermission("folio", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateFolio(c, db)
	})
	folios.Put("/:id", middleware.RequireResourcePermission("folio", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateFolio(c, db)
	})
	folios.Delete("/:id", middleware.RequireResourcePermission("folio", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteFolio(c, db)
	})
}
