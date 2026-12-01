// backend/routes/pump.go
package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// SetupPumpRoutes registers the pump entry routes used by the
// pump management section.
func SetupPumpRoutes(api fiber.Router, db *gorm.DB) {
	pumps := api.Group("/pumps", middleware.AuthMiddleware(db))

	pumps.Get("/get-all-pump", middleware.RequireResourcePermission("pump", "view"), func(c *fiber.Ctx) error {
		return handlers.GetPumps(c, db)
	})
	pumps.Get("/:id/get-pump-details", middleware.RequireResourcePermission("pump", "view"), func(c *fiber.Ctx) error {
		return handlers.GetPump(c, db)
	})
	pumps.Post("/create-pump", middleware.RequireResourcePermission("pump", "create"), func(c *fiber.Ctx) error {
		return handlers.CreatePump(c, db)
	})
	pumps.Put("/:id/update-pump", middleware.RequireResourcePermission("pump", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdatePump(c, db)
	})
	pumps.Delete("/:id/delete-pump", middleware.RequireResourcePermission("pump", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeletePump(c, db)
	})
}
