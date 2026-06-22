package satusehat

import (
	"encoding/json"
	"fmt"
)

// parseFHIRError extracts a readable error from a failed FHIR response.
func parseFHIRError(resp *FHIRResponse) error {
	issue := ""
	if resp.Body != nil {
		if iss, ok := resp.Body["issue"].([]interface{}); ok && len(iss) > 0 {
			if first, ok := iss[0].(map[string]interface{}); ok {
				if d, ok := first["diagnostics"].(string); ok {
					issue = d
				} else if d, ok := first["details"].(map[string]interface{}); ok {
					if t, ok := d["text"].(string); ok {
						issue = t
					}
				}
			}
		}
	}
	if issue != "" {
		return fmt.Errorf("SATUSEHAT %d: %s", resp.StatusCode, issue)
	}
	raw := resp.Raw
	if len(raw) > 200 {
		raw = raw[:200]
	}
	return fmt.Errorf("SATUSEHAT %d: %s", resp.StatusCode, raw)
}

// toJSONStr is a helper to serialize maps to JSON string for logging.
func toJSONStr(v interface{}) string {
	b, _ := json.Marshal(v)
	return string(b)
}
