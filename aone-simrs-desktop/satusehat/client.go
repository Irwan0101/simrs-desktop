package satusehat

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"sync"
	"time"
)

type Client struct {
	baseURL    string
	authURL    string
	clientID   string
	clientSecret string
	orgID      string

	token      string
	tokenExp   time.Time
	mu         sync.RWMutex
	httpClient *http.Client
}

func NewClient(baseURL, authURL, clientID, clientSecret, orgID string) *Client {
	return &Client{
		baseURL:      baseURL,
		authURL:      authURL,
		clientID:     clientID,
		clientSecret: clientSecret,
		orgID:        orgID,
		httpClient:   &http.Client{Timeout: 30 * time.Second},
	}
}

type tokenResponse struct {
	AccessToken string          `json:"access_token"`
	ExpiresIn   json.RawMessage `json:"expires_in"`
	TokenType   string          `json:"token_type"`
}

func (c *Client) authenticate() error {
	body := fmt.Sprintf("client_id=%s&client_secret=%s", c.clientID, c.clientSecret)
	req, err := http.NewRequest("POST", c.authURL, bytes.NewBufferString(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("auth request failed: %w", err)
	}
	defer resp.Body.Close()
	var tr tokenResponse
	if err := json.NewDecoder(resp.Body).Decode(&tr); err != nil {
		return fmt.Errorf("auth decode failed: %w", err)
	}
	c.token = tr.AccessToken
	var exp int
	if err := json.Unmarshal(tr.ExpiresIn, &exp); err != nil {
		var expStr string
		if err2 := json.Unmarshal(tr.ExpiresIn, &expStr); err2 != nil {
			return fmt.Errorf("auth decode failed: cannot parse expires_in: %w", err2)
		}
		exp, err = strconv.Atoi(expStr)
		if err != nil {
			return fmt.Errorf("auth decode failed: cannot parse expires_in string: %w", err)
		}
	}
	c.tokenExp = time.Now().Add(time.Duration(exp-60) * time.Second)
	return nil
}

func (c *Client) getToken() (string, error) {
	c.mu.RLock()
	if c.token != "" && time.Now().Before(c.tokenExp) {
		t := c.token
		c.mu.RUnlock()
		return t, nil
	}
	c.mu.RUnlock()
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.token != "" && time.Now().Before(c.tokenExp) {
		return c.token, nil
	}
	if err := c.authenticate(); err != nil {
		return "", err
	}
	return c.token, nil
}

func (c *Client) request(method, path string, data interface{}) (*http.Response, error) {
	token, err := c.getToken()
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

func (c *Client) Get(path string) (*http.Response, error) {
	return c.request("GET", path, nil)
}

func (c *Client) Post(path string, data interface{}) (*http.Response, error) {
	return c.request("POST", path, data)
}

func (c *Client) Put(path string, data interface{}) (*http.Response, error) {
	return c.request("PUT", path, data)
}

func ReadResponse(resp *http.Response) (map[string]interface{}, error) {
	defer resp.Body.Close()
	var result map[string]interface{}
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("response decode failed: %w", err)
	}
	return result, nil
}

// TestConnection verifies OAuth2 connectivity and returns the token status.
func (c *Client) TestConnection() (map[string]interface{}, error) {
	token, err := c.getToken()
	if err != nil {
		return map[string]interface{}{
			"success": false,
			"message": fmt.Sprintf("Gagal autentikasi: %v", err),
		}, nil
	}
	// Try a simple FHIR search to verify API access
	resp, err := c.Get("/Organization?_count=1")
	if err != nil {
		return map[string]interface{}{
			"success": true,
			"message": "Token valid, namun API tidak merespon",
			"token":   token[:10] + "...",
		}, nil
	}
	result, _ := ReadResponse(resp)
	return map[string]interface{}{
		"success":     resp.StatusCode >= 200 && resp.StatusCode < 300,
		"message":     "Koneksi SATUSEHAT berhasil",
		"token":       token[:10] + "...",
		"status_code": resp.StatusCode,
		"response":    result,
	}, nil
}
