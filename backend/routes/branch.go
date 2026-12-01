package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupBranchRoutes(api fiber.Router, db *gorm.DB) {
	branches := api.Group("/branches", middleware.AuthMiddleware(db))
	branches.Get("/", middleware.RequireResourcePermission("branch", "view"), func(c *fiber.Ctx) error {
		return handlers.GetBranches(c, db)
	})
	branches.Get("/:id", middleware.RequireResourcePermission("branch", "view"), func(c *fiber.Ctx) error {
		return handlers.GetBranch(c, db)
	})
	branches.Post("/", middleware.RequireResourcePermission("branch", "create"), func(c *fiber.Ctx) error {
		return handlers.CreateBranch(c, db)
	})
	branches.Put("/:id", middleware.RequireResourcePermission("branch", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateBranch(c, db)
	})
	branches.Delete("/:id", middleware.RequireResourcePermission("branch", "delete"), func(c *fiber.Ctx) error {
		return handlers.DeleteBranch(c, db)
	})
}
