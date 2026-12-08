package models

import (
	"time"

	"gorm.io/gorm"
)

type ClientRateChart struct {
	ID               uint           `gorm:"primaryKey" json:"id"`
	CompanyID        *uint          `gorm:"index" json:"company_id,omitempty"`
	FromDate         time.Time      `gorm:"type:date;not null" json:"from_date"`
	ToDate           time.Time      `gorm:"type:date;not null" json:"to_date"`
	ClientID         uint           `gorm:"not null;index" json:"client_id"`
	ProductID        uint           `gorm:"not null;index" json:"product_id"`
	LoadingPointID   uint           `gorm:"not null;index" json:"loading_point_id"`
	UnloadingPointID uint           `gorm:"not null;index" json:"unloading_point_id"`
	ClientPrice      float64        `gorm:"type:decimal(15,2);not null" json:"client_price"`
	CreatedBy        int64          `json:"created_by,omitempty"`
	CreatedAt        *time.Time     `json:"created_at,omitempty"`
	UpdatedAt        *time.Time     `json:"updated_at,omitempty"`
	DeletedAt        gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
	Client           Client         `gorm:"foreignKey:ClientID" json:"client"`
	Product          Product        `gorm:"foreignKey:ProductID" json:"product"`
	LoadingPoint     LoadingPoint   `gorm:"foreignKey:LoadingPointID" json:"loading_point"`
	UnloadingPoint   UnloadingPoint `gorm:"foreignKey:UnloadingPointID" json:"unloading_point"`
}

func (ClientRateChart) TableName() string {
	return "client_rate_charts"
}
