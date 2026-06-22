package satusehat

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"time"
)

// SatuSehatHTTPClient wraps FHIR API calls with auto auth, 401 retry,
// and consistent error handling matching project patterns.
type SatuSehatHTTPClient struct {
	baseURL    string
	orgID      string
	auth       *SatuSehatAuthService
	httpClient *http.Client
}

func NewHTTPClient(baseURL, orgID string, auth *SatuSehatAuthService) *SatuSehatHTTPClient {
	if baseURL == "" {
		baseURL = "https://api-satusehat-stg.dto.kemkes.go.id/fhir-r4/v1"
		if v := os.Getenv("SATUSEHAT_BASE_URL"); v != "" {
			baseURL = v
		}
	}
	return &SatuSehatHTTPClient{
		baseURL:    baseURL,
		orgID:      orgID,
		auth:       auth,
		httpClient: &http.Client{Timeout: 30 * time.Second},
	}
}

type FHIRResponse struct {
	StatusCode int
	Body       map[string]interface{}
	Raw        string
}

func (c *SatuSehatHTTPClient) request(method, path string, data interface{}) (*http.Response, error) {
	token, err := c.auth.GetValidToken()
	if err != nil {
		return nil, err
	}
	var body io.Reader
	if data != nil {
		b, _ := json.Marshal(data)
		body = bytes.NewBuffer(b)
	}
	req, err := http.NewRequest(method, c.baseURL+path, body)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("Content-Type", "application/json")
	return c.httpClient.Do(req)
}

// doWithRetry executes a request and retries once on 401 (token refresh).
func (c *SatuSehatHTTPClient) doWithRetry(method, path string, data interface{}) (*FHIRResponse, error) {
	resp, err := c.request(method, path, data)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT %s %s failed: %w", method, path, err)
	}
	defer resp.Body.Close()
	b, _ := io.ReadAll(resp.Body)

	if resp.StatusCode == 401 {
		// Token expired mid-flight — refresh and retry once
		c.auth.GetValidToken()
		resp2, err2 := c.request(method, path, data)
		if err2 != nil {
			return nil, fmt.Errorf("SATUSEHAT %s %s retry failed: %w", method, path, err2)
		}
		defer resp2.Body.Close()
		b2, _ := io.ReadAll(resp2.Body)
		var result map[string]interface{}
		json.Unmarshal(b2, &result)
		return &FHIRResponse{
			StatusCode: resp2.StatusCode,
			Body:       result,
			Raw:        string(b2),
		}, nil
	}

	var result map[string]interface{}
	json.Unmarshal(b, &result)
	return &FHIRResponse{
		StatusCode: resp.StatusCode,
		Body:       result,
		Raw:        string(b),
	}, nil
}

func (c *SatuSehatHTTPClient) Get(path string) (*FHIRResponse, error) {
	return c.doWithRetry("GET", path, nil)
}

func (c *SatuSehatHTTPClient) Post(path string, data interface{}) (*FHIRResponse, error) {
	return c.doWithRetry("POST", path, data)
}

func (c *SatuSehatHTTPClient) Put(path string, data interface{}) (*FHIRResponse, error) {
	return c.doWithRetry("PUT", path, data)
}

// BaseURL returns the FHIR base URL.
func (c *SatuSehatHTTPClient) BaseURL() string { return c.baseURL }

// OrgID returns the organization ID.
func (c *SatuSehatHTTPClient) OrgID() string { return c.orgID }
