package models

import "time"

type GPS struct {
	ID             uint      `gorm:"primaryKey" json:"id"`
	GPSID          string    `gorm:"column:gps_id;type:varchar(100);not null" json:"gps_id"`
	ActivationDate time.Time `gorm:"type:date;not null" json:"activation_date"`
	Vendor         string    `gorm:"type:varchar(100)" json:"vendor"`
	Status         uint8     `gorm:"type:tinyint(1);not null;default:0" json:"status"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

func (GPS) TableName() string {
	return "gps"
}
