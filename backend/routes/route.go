// backend/routes/route.go
package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// SetupRouteRoutes registers the route entry routes used by the
// route management section.
func SetupRouteRoutes(api fiber.Router, db *gorm.DB) {
	routes := api.Group("/routes", middleware.AuthMiddleware(db))

	routes.Get("/get-all-route", middleware.RequireResourcePermission("route", "view"), func(c *fiber.Ctx) error {
		return handlers.GetRoutes(c, db)
	})
	routes.Get("/:id/get-route-details", middleware.RequireResourcePermission("route", "view"), func(c *fiber.Ctx) error {
		return handlers.GetRoute(c, db)
	})
	routes.Post("/create-route", middleware.RequireResourcePermission("route", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateRoute(c, db)
	})
	routes.Put("/:id/update-route", middleware.RequireResourcePermission("route", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateRoute(c, db)
	})
	routes.Delete("/:id/delete-route", middleware.RequireResourcePermission("route", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteRoute(c, db)
	})
}
