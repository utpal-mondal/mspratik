package models

import "time"

type ExtraFuelCashEntry struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	FolioID       uint      `gorm:"not null;index" json:"folio_id"`
	TripID        *uint     `gorm:"index" json:"trip_id"`
	GRChallanNo   string    `gorm:"type:varchar(100);not null" json:"gr_challan_no"`
	Date          time.Time `gorm:"type:date;not null" json:"date"`
	FuelQty       *float64  `gorm:"type:decimal(15,3)" json:"fuel_qty"`
	FuelAdvance   *float64  `gorm:"type:decimal(15,2)" json:"fuel_advance"`
	PumpID        *uint     `gorm:"index" json:"pump_id"`
	VehicleNumber string    `gorm:"type:varchar(30);not null" json:"vehicle_number"`
	VehicleID     *uint     `gorm:"index" json:"vehicle_id"`
	CashAdvance   *float64  `gorm:"type:decimal(15,2)" json:"cash_advance"`
	Remark        string    `gorm:"type:text" json:"remark"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

func (ExtraFuelCashEntry) TableName() string {
	return "extra_fuel_cash"
}
