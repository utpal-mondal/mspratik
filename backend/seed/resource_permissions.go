package seed

import (
	"fmt"

	"wms-backend/models"
	"wms-backend/permissions"

	"gorm.io/gorm"
)

func SeedResourcePermissions(db *gorm.DB) error {
	for _, resource := range permissions.Resources {
		for _, action := range resource.Actions {
			name := permissions.Name(resource.Key, action)
			permission := models.Permission{Name: name, GuardName: "web"}
			if err := db.FirstOrCreate(&permission, models.Permission{Name: name}).Error; err != nil {
				return fmt.Errorf("seed permission %q: %w", name, err)
			}
		}
	}

	return nil
}
