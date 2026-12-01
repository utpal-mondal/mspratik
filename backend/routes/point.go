package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupLoadingPointRoutes(api fiber.Router, db *gorm.DB) {
	setupPointRoutes(api, db, "/loading-points", "loading-point", handlers.GetLoadingPoints, handlers.GetLoadingPoint, handlers.CreateLoadingPoint, handlers.UpdateLoadingPoint, handlers.DeleteLoadingPoint)
}

func SetupUnloadingPointRoutes(api fiber.Router, db *gorm.DB) {
	setupPointRoutes(api, db, "/unloading-points", "unloading-point", handlers.GetUnloadingPoints, handlers.GetUnloadingPoint, handlers.CreateUnloadingPoint, handlers.UpdateUnloadingPoint, handlers.DeleteUnloadingPoint)
}

type pointHandler func(*fiber.Ctx, *gorm.DB) error

func setupPointRoutes(api fiber.Router, db *gorm.DB, path, resource string, getList, getOne, create, update, delete pointHandler) {
	points := api.Group(path, middleware.AuthMiddleware(db))
	points.Get("/", middleware.RequireResourcePermission(resource, "view"), func(c *fiber.Ctx) error { return getList(c, db) })
	points.Get("/:id", middleware.RequireResourcePermission(resource, "view"), func(c *fiber.Ctx) error { return getOne(c, db) })
	points.Post("/", middleware.RequireResourcePermission(resource, "create"), func(c *fiber.Ctx) error { return create(c, db) })
	points.Put("/:id", middleware.RequireResourcePermission(resource, "edit"), func(c *fiber.Ctx) error { return update(c, db) })
	points.Delete("/:id", middleware.RequireResourcePermission(resource, "delete"), func(c *fiber.Ctx) error { return delete(c, db) })
}
