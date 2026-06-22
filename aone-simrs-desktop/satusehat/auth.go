package satusehat

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"
)

// SatuSehatAuthService handles OAuth2 authentication for SATUSEHAT Kemenkes.
// Credentials priority: env var > DB settings (set via SetCredentials).
type SatuSehatAuthService struct {
	clientID     string
	clientSecret string
	authURL      string

	token      string
	tokenExp   time.Time
	mu         sync.RWMutex
	httpClient *http.Client
}

type authTokenResponse struct {
	AccessToken string          `json:"access_token"`
	ExpiresIn   json.RawMessage `json:"expires_in"`
	TokenType   string          `json:"token_type"`
}

func NewAuthService() *SatuSehatAuthService {
	authURL := "https://api-satusehat-stg.dto.kemkes.go.id/oauth2/v1/accesstoken?grant_type=client_credentials"
	if v := os.Getenv("SATUSEHAT_AUTH_URL"); v != "" {
		authURL = v
	}
	clientID := os.Getenv("SATUSEHAT_CLIENT_ID")
	clientSecret := os.Getenv("SATUSEHAT_CLIENT_SECRET")

	return &SatuSehatAuthService{
		clientID:     clientID,
		clientSecret: clientSecret,
		authURL:      authURL,
		httpClient:   &http.Client{Timeout: 30 * time.Second},
	}
}

func (a *SatuSehatAuthService) SetCredentials(clientID, clientSecret string) {
	a.mu.Lock()
	defer a.mu.Unlock()
	if a.clientID == "" {
		a.clientID = clientID
	}
	if a.clientSecret == "" {
		a.clientSecret = clientSecret
	}
}

func (a *SatuSehatAuthService) hasCredentials() bool {
	a.mu.RLock()
	defer a.mu.RUnlock()
	return a.clientID != "" && a.clientSecret != ""
}

func (a *SatuSehatAuthService) authenticate() error {
	if !a.hasCredentials() {
		return fmt.Errorf("SATUSEHAT client_id and client_secret not set (env var or SetCredentials)")
	}
	a.mu.RLock()
	cid, cs := a.clientID, a.clientSecret
	authURL := a.authURL
	a.mu.RUnlock()

	body := fmt.Sprintf("client_id=%s&client_secret=%s", cid, cs)
	req, err := http.NewRequest("POST", authURL, strings.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	resp, err := a.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("auth request failed: %w", err)
	}
	defer resp.Body.Close()

	b, _ := io.ReadAll(resp.Body)
	var tr authTokenResponse
	if err := json.Unmarshal(b, &tr); err != nil {
		return fmt.Errorf("auth decode failed: %w", err)
	}
	if tr.AccessToken == "" {
		return fmt.Errorf("auth response has no access_token: %s", string(b))
	}

	exp, err := parseExpiresIn(tr.ExpiresIn)
	if err != nil {
		return fmt.Errorf("auth decode failed: %w", err)
	}

	a.mu.Lock()
	a.token = tr.AccessToken
	a.tokenExp = time.Now().Add(time.Duration(exp-60) * time.Second)
	a.mu.Unlock()
	return nil
}

func (a *SatuSehatAuthService) GetValidToken() (string, error) {
	a.mu.RLock()
	if a.token != "" && time.Now().Before(a.tokenExp) {
		t := a.token
		a.mu.RUnlock()
		return t, nil
	}
	a.mu.RUnlock()

	a.mu.Lock()
	defer a.mu.Unlock()
	if a.token != "" && time.Now().Before(a.tokenExp) {
		return a.token, nil
	}
	if err := a.authenticate(); err != nil {
		return "", err
	}
	return a.token, nil
}

// TestConnection verifies OAuth2 and FHIR API access.
func (a *SatuSehatAuthService) TestConnection(baseURL string) (map[string]interface{}, error) {
	token, err := a.GetValidToken()
	if err != nil {
		return map[string]interface{}{
			"success": false,
			"message": fmt.Sprintf("Gagal autentikasi: %v", err),
		}, nil
	}
	req, _ := http.NewRequest("GET", baseURL+"/Organization?_count=1", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("Content-Type", "application/json")
	resp, err := a.httpClient.Do(req)
	if err != nil {
		return map[string]interface{}{
			"success": true,
			"message": "Token valid, namun API tidak merespon",
			"token":   token[:10] + "...",
		}, nil
	}
	defer resp.Body.Close()
	var result map[string]interface{}
	json.NewDecoder(resp.Body).Decode(&result)
	return map[string]interface{}{
		"success":     resp.StatusCode >= 200 && resp.StatusCode < 300,
		"message":     "Koneksi SATUSEHAT berhasil",
		"token":       token[:10] + "...",
		"status_code": resp.StatusCode,
		"response":    result,
	}, nil
}

func parseExpiresIn(raw json.RawMessage) (int, error) {
	var exp int
	if err := json.Unmarshal(raw, &exp); err == nil {
		return exp, nil
	}
	var expStr string
	if err := json.Unmarshal(raw, &expStr); err != nil {
		return 0, fmt.Errorf("cannot parse expires_in: %w", err)
	}
	var n int
	if _, err := fmt.Sscanf(expStr, "%d", &n); err != nil {
		return 0, fmt.Errorf("cannot parse expires_in string: %w", err)
	}
	return n, nil
}
