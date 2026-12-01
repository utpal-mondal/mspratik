// backend/routes/vehicle.go
package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// SetupVehicleRoutes registers the vehicle entry routes used by the
// vehicle management section.
func SetupVehicleRoutes(api fiber.Router, db *gorm.DB) {
	vehicles := api.Group("/vehicles", middleware.AuthMiddleware(db))

	vehicles.Get("/get-all-vehicle", middleware.RequireResourcePermission("vehicle", "view"), func(c *fiber.Ctx) error {
		return handlers.GetVehicles(c, db)
	})
	vehicles.Get("/:id/get-vehicle-details", middleware.RequireResourcePermission("vehicle", "view"), func(c *fiber.Ctx) error {
		return handlers.GetVehicle(c, db)
	})
	vehicles.Post("/create-vahicle", middleware.RequireResourcePermission("vehicle", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateVehicle(c, db)
	})
	vehicles.Put("/:id/update-vehicle", middleware.RequireResourcePermission("vehicle", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateVehicle(c, db)
	})
	vehicles.Delete("/:id/delete-vehicle", middleware.RequireResourcePermission("vehicle", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteVehicle(c, db)
	})
	vehicles.Post("/:id/upload-document", middleware.RequireResourcePermission("vehicle", "edit"), func(c *fiber.Ctx) error {
		return handlers.UploadVehicleDocument(c, db)
	})
	vehicles.Get("/:id/documents", middleware.RequireResourcePermission("vehicle", "view"), func(c *fiber.Ctx) error {
		return handlers.GetVehicleDocuments(c, db)
	})
	vehicles.Delete("/:id/documents/:docId/delete-document", middleware.RequireResourcePermission("vehicle", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteVehicleDocument(c, db)
	})
}
