// backend/routes/settings.go
package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

// SetupSettingsRoutes registers the user and role management routes.
func SetupSettingsRoutes(api fiber.Router, db *gorm.DB) {
	settings := api.Group("/settings", middleware.AuthMiddleware(db))

	settings.Get("/get-roles", middleware.RequireAnyPermission(
		"roles.view", "roles.create", "roles.edit",
		"user-management.create", "user-management.edit",
	), func(c *fiber.Ctx) error {
		return handlers.GetRoles(c, db)
	})
	settings.Post("/create-role", middleware.RequireResourcePermission("roles", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateRole(c, db)
	})
	settings.Put("/update-role/:id", middleware.RequireResourcePermission("roles", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateRole(c, db)
	})
	settings.Delete("/delete-role/:id", middleware.RequireResourcePermission("roles", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteRole(c, db)
	})

	settings.Get("/get-users", middleware.RequireResourcePermission("user-management", "view"), func(c *fiber.Ctx) error {
		return handlers.GetSettingsUsers(c, db)
	})
	settings.Get("/get-user/:id", middleware.RequireAnyPermission(
		"user-management.view", "user-management.edit",
	), func(c *fiber.Ctx) error {
		return handlers.GetSettingsUser(c, db)
	})
	settings.Post("/create-user", middleware.RequireResourcePermission("user-management", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateSettingsUser(c, db)
	})
	settings.Put("/update-user/:id", middleware.RequireResourcePermission("user-management", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateSettingsUser(c, db)
	})
	settings.Put("/change-password/:id", middleware.RequireResourcePermission("user-management", "edit"), func(c *fiber.Ctx) error {
		return handlers.ChangeSettingsUserPassword(c, db)
	})
	settings.Delete("/delete-user/:id", middleware.RequireResourcePermission("user-management", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteSettingsUser(c, db)
	})
}
