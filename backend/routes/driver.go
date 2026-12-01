// backend/routes/driver.go
package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// SetupDriverRoutes registers the driver entry routes used by the
// driver management section.
func SetupDriverRoutes(api fiber.Router, db *gorm.DB) {
	drivers := api.Group("/drivers", middleware.AuthMiddleware(db))

	drivers.Get("/get-all-driver", middleware.RequireResourcePermission("driver", "view"), func(c *fiber.Ctx) error {
		return handlers.GetDrivers(c, db)
	})
	drivers.Get("/:id/get-driver-details", middleware.RequireResourcePermission("driver", "view"), func(c *fiber.Ctx) error {
		return handlers.GetDriver(c, db)
	})
	drivers.Post("/create-driver", middleware.RequireResourcePermission("driver", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateDriver(c, db)
	})
	drivers.Put("/:id/update-driver", middleware.RequireResourcePermission("driver", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateDriver(c, db)
	})
	drivers.Delete("/:id/delete-driver", middleware.RequireResourcePermission("driver", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteDriver(c, db)
	})
	drivers.Get("/:id/documents", middleware.RequireResourcePermission("driver", "view"), func(c *fiber.Ctx) error {
		return handlers.GetDriverDocuments(c, db)
	})
	drivers.Post("/:id/documents", middleware.RequireResourcePermission("driver", "edit"), func(c *fiber.Ctx) error {
		return handlers.UploadDriverDocument(c, db)
	})
	drivers.Delete("/:id/documents/:documentId/delete-document", middleware.RequireResourcePermission("driver", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteDriverDocument(c, db)
	})
}
