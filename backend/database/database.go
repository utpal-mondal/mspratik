// backend/database/database.go
package database

import (
	"fmt"
	"log"

	"wms-backend/config"
	"wms-backend/models"
	"wms-backend/seed"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

// Init initializes the database connection and runs migrations
func Init() (*gorm.DB, error) {
	cfg, err := config.LoadConfig()
	if err != nil {
		return nil, fmt.Errorf("failed to load config: %w", err)
	}

	dsn := cfg.GetDSN()

	var dbLogger logger.Interface
	if cfg.IsDevelopment() {
		dbLogger = logger.Default.LogMode(logger.Info)
	} else {
		dbLogger = logger.Default.LogMode(logger.Error)
	}

	DB, err = gorm.Open(mysql.Open(dsn), &gorm.Config{
		Logger: dbLogger,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	if err := DB.AutoMigrate(&models.DriverDocument{}); err != nil {
		return nil, fmt.Errorf("failed to migrate driver documents table: %w", err)
	}
	if err := DB.AutoMigrate(&models.FolioNumberReservation{}); err != nil {
		return nil, fmt.Errorf("failed to migrate folio number reservations table: %w", err)
	}
	if err := DB.AutoMigrate(&models.ExtraFuelCashEntry{}); err != nil {
		return nil, fmt.Errorf("failed to migrate extra fuel and cash entries table: %w", err)
	}
	if err := DB.AutoMigrate(&models.GPS{}); err != nil {
		return nil, fmt.Errorf("failed to migrate GPS table: %w", err)
	}
	if err := DB.AutoMigrate(&models.Pump{}); err != nil {
		return nil, fmt.Errorf("failed to migrate pumps table: %w", err)
	}
	if err := DB.AutoMigrate(&models.BrokerRateChart{}); err != nil {
		return nil, fmt.Errorf("failed to migrate broker rate charts table: %w", err)
	}
	if err := DB.AutoMigrate(&models.ClientRateChart{}); err != nil {
		return nil, fmt.Errorf("failed to migrate client rate charts table: %w", err)
	}

	// Auto migrate models
	// if err := runMigrations(); err != nil {
	// 	return nil, fmt.Errorf("failed to run migrations: %w", err)
	// }

	log.Println("Database connection established")
	return DB, nil
}

// runMigrations runs database migrations
func runMigrations() error {
	// First create all tables without constraints
	models := []interface{}{
		// Core Models
		&models.User{},
		&models.Company{},
		&models.Vehicle{},
		&models.Driver{},
		&models.Broker{},
		&models.Client{},
		&models.Cargo{},
		&models.Route{},
		&models.RouteStop{},
		&models.Bank{},
		&models.Vessal{},
		&models.Product{},
		&models.Pump{},

		// Roles and Permissions
		&models.Role{},
		&models.Permission{},
		&models.ModelHasRole{},
		&models.RoleHasPermission{},

		// Legacy Permissions
		&models.UserPermissionLegacy{},

		// Revoked auth tokens
		&models.RevokedToken{},
	}

	// Create tables with AutoMigrate (compatible with MariaDB)
	for _, model := range models {
		if err := DB.AutoMigrate(model); err != nil {
			log.Printf("Warning: Failed to migrate table for %T: %v", model, err)
			// Continue with other tables even if one fails
		}
	}

	// Skip custom constraints for MariaDB compatibility
	log.Println("Skipping custom constraints to avoid SQL syntax errors")

	return nil
}

// Seed can be implemented later if needed
func Seed() error {
	if err := seed.SeedInitialData(DB); err != nil {
		return err
	}
	return seed.SeedResourcePermissions(DB)
}
