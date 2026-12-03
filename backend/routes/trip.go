package routes

import (
	"wms-backend/handlers"
	"wms-backend/middleware"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func SetupTripRoutes(api fiber.Router, db *gorm.DB) {
	trips := api.Group("/trips", middleware.AuthMiddleware(db))
	trips.Get("/lookups", middleware.RequireAnyPermission("folio.view", "folio.create", "folio.edit"), func(c *fiber.Ctx) error {
		return handlers.GetTripLookups(c, db)
	})
	trips.Get("/:tripId", middleware.RequireResourcePermission("folio", "view"), func(c *fiber.Ctx) error {
		return handlers.GetTrip(c, db)
	})
	trips.Put("/:tripId", middleware.RequireResourcePermission("folio", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateTrip(c, db)
	})

	folios := api.Group("/folios", middleware.AuthMiddleware(db))
	folios.Get("/:folioId/extra-fuel-cash", middleware.RequireResourcePermission("folio", "view"), func(c *fiber.Ctx) error {
		return handlers.GetFolioExtraFuelCashEntries(c, db)
	})
	folios.Post("/:folioId/extra-fuel-cash", middleware.RequireResourcePermission("folio", "edit"), func(c *fiber.Ctx) error {
		return handlers.CreateFolioExtraFuelCashEntry(c, db)
	})
	folios.Put("/:folioId/extra-fuel-cash/:entryId", middleware.RequireResourcePermission("folio", "edit"), func(c *fiber.Ctx) error {
		return handlers.UpdateFolioExtraFuelCashEntry(c, db)
	})
	folios.Get("/:folioId/trips", middleware.RequireResourcePermission("folio", "view"), func(c *fiber.Ctx) error {
		return handlers.GetFolioTrips(c, db)
	})
	folios.Post("/:folioId/trips", middleware.RequireResourcePermission("folio", "edit"), func(c *fiber.Ctx) error {
		return handlers.CreateTrip(c, db)
	})
}
