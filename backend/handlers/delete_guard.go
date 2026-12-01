package handlers

import (
	"fmt"
	"log"
	"strconv"

	"wms-backend/models"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type deleteReference struct {
	table       string
	condition   string
	description string
}

type deleteResourceConfig struct {
	entity         string
	target         func() interface{}
	companyScoped  bool
	references     []deleteReference
	requiresCadmin bool
}

var deleteResourceConfigs = map[string]deleteResourceConfig{
	"branch": {
		entity:         "branch",
		target:         func() interface{} { return &models.Branch{} },
		requiresCadmin: true,
		references: []deleteReference{{
			table: "folio", condition: "branch_id = ?", description: "existing folios",
		}},
	},
	"firm": {
		entity:         "firm",
		target:         func() interface{} { return &models.Firm{} },
		requiresCadmin: true,
		references: []deleteReference{{
			table: "trip", condition: "firm_id = ?", description: "loading entries",
		}},
	},
	"loading-point": {
		entity:         "loading point",
		target:         func() interface{} { return &models.LoadingPoint{} },
		requiresCadmin: true,
		references: []deleteReference{{
			table: "trip", condition: "loading_point_id = ?", description: "loading entries",
		}},
	},
	"unloading-point": {
		entity:         "unloading point",
		target:         func() interface{} { return &models.UnloadingPoint{} },
		requiresCadmin: true,
		references: []deleteReference{{
			table: "trip", condition: "unloading_point_id = ?", description: "unloading entries",
		}},
	},
	"vehicle": {
		entity:        "vehicle",
		target:        func() interface{} { return &models.Vehicle{} },
		companyScoped: true,
		references: []deleteReference{
			{table: "trip", condition: "vehicle_id = ?", description: "loading entries"},
			{table: "vehicle_documents", condition: "vehicle_id = ? AND deleted_at IS NULL", description: "vehicle documents"},
		},
	},
	"gps": {
		entity:         "GPS record",
		target:         func() interface{} { return &models.GPS{} },
		requiresCadmin: true,
	},
	"driver": {
		entity:        "driver",
		target:        func() interface{} { return &models.Driver{} },
		companyScoped: true,
		references: []deleteReference{{
			table: "driver_documents", condition: "driver_id = ? AND deleted_at IS NULL", description: "driver documents",
		}},
	},
	"broker": {
		entity:        "broker",
		target:        func() interface{} { return &models.Broker{} },
		companyScoped: true,
		references: []deleteReference{{
			table: "trip", condition: "broker_id = ?", description: "loading entries",
		}},
	},
	"consignor": {
		entity:         "consignor",
		target:         func() interface{} { return &models.Consignor{} },
		requiresCadmin: true,
		references: []deleteReference{{
			table: "trip", condition: "consignor_id = ?", description: "loading entries",
		}},
	},
	"vessel": {
		entity:        "vessel",
		target:        func() interface{} { return &models.Vessal{} },
		companyScoped: true,
		references: []deleteReference{{
			table: "trip", condition: "vessal_id = ?", description: "loading entries",
		}},
	},
	"product": {
		entity:        "product",
		target:        func() interface{} { return &models.Product{} },
		companyScoped: true,
		references: []deleteReference{{
			table: "trip", condition: "product_id = ?", description: "loading entries",
		}},
	},
	"pump": {
		entity:        "pump",
		target:        func() interface{} { return &models.Pump{} },
		companyScoped: true,
		references: []deleteReference{{
			table: "trip", condition: "pump_id = ?", description: "loading entries",
		}},
	},
	"client": {
		entity:        "client",
		target:        func() interface{} { return &models.Client{} },
		companyScoped: true,
		references: []deleteReference{{
			table: "trip", condition: "client_id = ?", description: "loading entries",
		}},
	},
	"route": {
		entity: "route",
		target: func() interface{} { return &models.Route{} },
		references: []deleteReference{{
			table: "route_stops", condition: "route_id = ?", description: "route stops",
		}},
	},
}

func rejectDeleteIfReferenced(
	c *fiber.Ctx,
	db *gorm.DB,
	id uint64,
	entity string,
	references ...deleteReference,
) (bool, error) {
	for _, reference := range references {
		var count int64
		if err := db.Table(reference.table).Where(reference.condition, id).Count(&count).Error; err != nil {
			log.Printf("Failed to check whether %s %d is referenced by %s: %v", entity, id, reference.description, err)
			return true, c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"status":  "fail",
				"message": fmt.Sprintf("Failed to check whether this %s can be deleted", entity),
			})
		}
		if count > 0 {
			return true, c.Status(fiber.StatusConflict).JSON(fiber.Map{
				"status":  "fail",
				"message": fmt.Sprintf("Cannot delete this %s because it is already in use by %s", entity, reference.description),
			})
		}
	}

	return false, nil
}

func rejectDeleteIfResourceReferenced(c *fiber.Ctx, db *gorm.DB, id uint64, resource string) (bool, error) {
	config, ok := deleteResourceConfigs[resource]
	if !ok {
		return true, c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Unsupported delete resource",
		})
	}
	return rejectDeleteIfReferenced(c, db, id, config.entity, config.references...)
}

func CheckDeleteAvailability(c *fiber.Ctx, db *gorm.DB) error {
	authUser, ok := getAuthUser(c)
	if !ok {
		return fiber.NewError(fiber.StatusForbidden, "Access denied")
	}

	resource := c.Params("resource")
	config, ok := deleteResourceConfigs[resource]
	if !ok {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Unsupported delete resource",
		})
	}
	if config.requiresCadmin && authUser.IsCadmin != "1" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
			"status": "fail", "message": "Only company admin can access this resource",
		})
	}

	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil || id == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"status": "fail", "message": "Invalid record id",
		})
	}

	query := db.Model(config.target())
	if config.companyScoped && authUser.CompanyID != nil {
		query = query.Where("company_id = ?", *authUser.CompanyID)
	}
	if resource == "route" {
		query = routesForCompany(db, authUser.CompanyID)
	}
	var count int64
	if err := query.Where("id = ?", id).Count(&count).Error; err != nil {
		log.Printf("Failed to verify delete access for %s %d: %v", resource, id, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"status": "fail", "message": "Failed to verify record access",
		})
	}
	if count == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
			"status": "fail", "message": "Record not found",
		})
	}

	if handled, err := rejectDeleteIfResourceReferenced(c, db, id, resource); handled {
		return err
	}

	return c.JSON(fiber.Map{"status": "success", "can_delete": true})
}
