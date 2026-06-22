package bpjsbridge

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

// Config holds the BPJS Bridge Service connection settings.
type Config struct {
	BaseURL  string // e.g. http://127.0.0.1:4002/api/bpjs
	TenantID string // e.g. aone-dev
	Timeout  time.Duration
}

// Client is the HTTP client for the BPJS Bridge Service.
type Client struct {
	config Config
	http   *http.Client
}

// New creates a new BPJS Bridge client.
func New(cfg Config) *Client {
	timeout := cfg.Timeout
	if timeout == 0 {
		timeout = 30 * time.Second
	}
	return &Client{
		config: cfg,
		http:   &http.Client{Timeout: timeout},
	}
}

// buildURL builds the full URL to the bridge service.
func (c *Client) buildURL(service, path string) string {
	// service = vclaim or antrean
	// path = e.g. "Peserta/nokartu/.../tglSEP/..."
	return fmt.Sprintf("%s/%s/%s/%s", c.config.BaseURL, c.config.TenantID, service, path)
}

// doRequest performs an HTTP request to the bridge service.
func (c *Client) doRequest(method, url string, body interface{}) ([]byte, error) {
	var reqBody io.Reader
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			return nil, fmt.Errorf("marshal request body: %w", err)
		}
		reqBody = bytes.NewReader(b)
	}

	req, err := http.NewRequest(method, url, reqBody)
	if err != nil {
		return nil, fmt.Errorf("create request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.http.Do(req)
	if err != nil {
		return nil, fmt.Errorf("bridge request failed: %w", err)
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("read response: %w", err)
	}

	if resp.StatusCode >= 400 {
		var errResp map[string]interface{}
		if json.Unmarshal(respBody, &errResp) == nil {
			if msg, ok := errResp["message"]; ok {
				return nil, fmt.Errorf("bridge error (HTTP %d): %v", resp.StatusCode, msg)
			}
		}
		return nil, fmt.Errorf("bridge error (HTTP %d): %s", resp.StatusCode, string(respBody))
	}

	return respBody, nil
}

// CallVClaim makes a request to any VClaim endpoint via the bridge.
func (c *Client) CallVClaim(method, path string, body interface{}) ([]byte, error) {
	url := c.buildURL("vclaim", path)
	resp, err := c.doRequest(method, url, body)
	if err != nil {
		return nil, fmt.Errorf("vclaim %s %s: %w", method, path, err)
	}
	return resp, nil
}

// CallAntrean makes a request to any Antrean endpoint via the bridge.
func (c *Client) CallAntrean(method, path string, body interface{}) ([]byte, error) {
	url := c.buildURL("antrean", path)
	resp, err := c.doRequest(method, url, body)
	if err != nil {
		return nil, fmt.Errorf("antrean %s %s: %w", method, path, err)
	}
	return resp, nil
}

// Get is a convenience method for GET requests.
func (c *Client) Get(service, path string) ([]byte, error) {
	return c.doRequest(http.MethodGet, c.buildURL(service, path), nil)
}

// Post is a convenience method for POST requests.
func (c *Client) Post(service, path string, body interface{}) ([]byte, error) {
	return c.doRequest(http.MethodPost, c.buildURL(service, path), body)
}

// Put is a convenience method for PUT requests.
func (c *Client) Put(service, path string, body interface{}) ([]byte, error) {
	return c.doRequest(http.MethodPut, c.buildURL(service, path), body)
}

// Delete is a convenience method for DELETE requests.
func (c *Client) Delete(service, path string) ([]byte, error) {
	return c.doRequest(http.MethodDelete, c.buildURL(service, path), nil)
}

// RawGet makes a GET request to an arbitrary URL on the bridge server.
func (c *Client) RawGet(url string) ([]byte, error) {
	return c.doRequest(http.MethodGet, url, nil)
}
