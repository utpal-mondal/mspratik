package models

import (
	"time"
)

type Folio struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	BranchID    uint      `gorm:"not null;index" json:"branch_id"`
	Branch      Branch    `gorm:"foreignKey:BranchID" json:"branch"`
	FolioNo     string    `gorm:"type:varchar(32);not null;uniqueIndex:uq_folio_date_folio_no,priority:2" json:"folio_no"`
	Amount      *float64  `gorm:"type:decimal(12,2)" json:"amount"`
	BankPayment *float64  `gorm:"type:decimal(12,2)" json:"bank_payment"`
	Date        time.Time `gorm:"type:date;not null;index;uniqueIndex:uq_folio_date_folio_no,priority:1" json:"date"`
	Remark      string    `gorm:"type:text" json:"remark"`
	FolioType   string    `gorm:"type:varchar(20);not null" json:"folio_type"`
	NoOfTrips   int       `gorm:"->;column:no_of_trips" json:"no_of_trips"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

func (Folio) TableName() string {
	return "folio"
}

type FolioNumberReservation struct {
	ID        uint      `gorm:"primaryKey"`
	Date      time.Time `gorm:"type:date;not null;uniqueIndex:uq_folio_number_reservation_date_no,priority:1"`
	FolioNo   string    `gorm:"type:varchar(32);not null;uniqueIndex:uq_folio_number_reservation_date_no,priority:2"`
	Token     string    `gorm:"type:char(64);not null;uniqueIndex"`
	ExpiresAt time.Time `gorm:"type:datetime(3);not null;index"`
	CreatedAt time.Time
}

func (FolioNumberReservation) TableName() string {
	return "folio_number_reservation"
}
