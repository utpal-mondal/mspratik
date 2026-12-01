// backend/routes/client.go
package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// SetupClientRoutes registers the client entry routes used by the
// client management section.
func SetupClientRoutes(api fiber.Router, db *gorm.DB) {
	clients := api.Group("/clients", middleware.AuthMiddleware(db))

	clients.Get("/get-all-client", middleware.RequireResourcePermission("client", "view"), func(c *fiber.Ctx) error {
		return handlers.GetClients(c, db)
	})
	clients.Get("/:id/get-client-details", middleware.RequireResourcePermission("client", "view"), func(c *fiber.Ctx) error {
		return handlers.GetClient(c, db)
	})
	clients.Post("/create-client", middleware.RequireResourcePermission("client", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateClient(c, db)
	})
	clients.Put("/:id/update-client", middleware.RequireResourcePermission("client", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateClient(c, db)
	})
	clients.Delete("/:id/delete-client", middleware.RequireResourcePermission("client", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteClient(c, db)
	})
}
