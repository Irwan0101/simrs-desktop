package satusehat

import (
	"encoding/json"
	"time"

	"gorm.io/gorm"
)

// SyncLogWriter handles writing sync failures to the database.
type SyncLogWriter struct {
	db *gorm.DB
}

func NewSyncLogWriter(db *gorm.DB) *SyncLogWriter {
	return &SyncLogWriter{db: db}
}

type SyncLogEntry struct {
	ResourceType string `json:"resource_type"`
	InternalID   uint   `json:"internal_id"`
	Payload      string `json:"payload"`
	Status       string `json:"status"`
	ErrorMessage string `json:"error_message"`
	RetryCount   int    `json:"retry_count"`
	MaxRetry     int    `json:"max_retry"`
	LastRetryAt  *time.Time `json:"last_retry_at,omitempty"`
}

func (w *SyncLogWriter) Log(resourceType string, internalID uint, payload interface{}, err error) {
	payloadStr := ""
	if p, ok := payload.(string); ok {
		payloadStr = p
	} else if payload != nil {
		b, _ := json.Marshal(payload)
		payloadStr = string(b)
	}
	errMsg := ""
	if err != nil {
		errMsg = err.Error()
	}
	status := "synced"
	if errMsg != "" {
		status = "failed"
	}
	now := time.Now()
	w.db.Create(&map[string]interface{}{
		"resource_type": resourceType,
		"internal_id":   internalID,
		"payload":       payloadStr,
		"status":        status,
		"error_message": errMsg,
		"retry_count":   0,
		"max_retry":     3,
		"last_retry_at": &now,
	})
}
