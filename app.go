package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// App はアプリ本体。gomc-rest への HTTP クライアントを保持する。
type App struct {
	ctx     context.Context
	baseURL string
	http    *http.Client
}

// NewApp は App を生成する。
func NewApp() *App {
	return &App{
		baseURL: "http://localhost:8080",
		http:    &http.Client{Timeout: 10 * time.Second},
	}
}

// startup は Wails 起動時に呼ばれ、context を保存する。
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// GetBaseURL は現在の接続先 URL を返す。
func (a *App) GetBaseURL() string {
	return a.baseURL
}

// SetBaseURL は接続先 URL を設定する。末尾スラッシュは除去する。
// http/https かつ host を持つ妥当な URL の時だけ更新し、現在値を返す。
// 不正な値では更新せず、従来の baseURL をそのまま返す（防御的検証）。
func (a *App) SetBaseURL(raw string) string {
	v := strings.TrimRight(strings.TrimSpace(raw), "/")
	// http/https かつ host を持ち、認証情報・クエリ・フラグメントを含まない URL のみ採用。
	// （認証情報の保存防止＋ doRequest の baseURL+path 連結が壊れないようにするため）
	if u, err := url.Parse(v); err == nil &&
		(u.Scheme == "http" || u.Scheme == "https") &&
		u.Hostname() != "" && u.User == nil && u.RawQuery == "" && u.Fragment == "" {
		a.baseURL = v
	}
	return a.baseURL
}

// APIError は gomc-rest のエラー応答（JSON）を表す。
// Error() は JSON 文字列を返すので、フロント側で JSON.parse して code 等を参照できる。
type APIError struct {
	Status  int    `json:"status"`
	Code    string `json:"code"`
	Message string `json:"error"`
	EndCode string `json:"end_code,omitempty"`
}

func (e *APIError) Error() string {
	b, _ := json.Marshal(e)
	return string(b)
}

// newTransportError は接続失敗など gomc-rest 応答以外のエラーを APIError 形に包む。
func newTransportError(err error) *APIError {
	return &APIError{Status: 0, Code: "transport_error", Message: err.Error()}
}

// doRequest は gomc-rest へリクエストを送り、成功時はレスポンス body を返す。
// method: HTTP メソッド, path: "/read" など, query: クエリ, body: nil 可。
func (a *App) doRequest(method, path string, query url.Values, body interface{}) ([]byte, error) {
	u := a.baseURL + path
	if len(query) > 0 {
		u += "?" + query.Encode()
	}

	var reader io.Reader
	if body != nil {
		b, err := json.Marshal(body)
		if err != nil {
			return nil, newTransportError(err)
		}
		reader = bytes.NewReader(b)
	}

	// アプリの context を親にして、終了時に進行中リクエストも中断できるようにする。
	parent := a.ctx
	if parent == nil {
		parent = context.Background()
	}
	ctx, cancel := context.WithTimeout(parent, 15*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(ctx, method, u, reader)
	if err != nil {
		return nil, newTransportError(err)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}

	resp, err := a.http.Do(req)
	if err != nil {
		return nil, newTransportError(err)
	}
	defer resp.Body.Close()

	data, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, newTransportError(err)
	}

	if resp.StatusCode >= 400 {
		var apiErr APIError
		if json.Unmarshal(data, &apiErr) == nil && apiErr.Code != "" {
			return nil, &apiErr
		}
		// JSON でない/code 無しのエラー応答
		return nil, &APIError{
			Status:  resp.StatusCode,
			Code:    "http_error",
			Message: fmt.Sprintf("HTTP %d: %s", resp.StatusCode, strings.TrimSpace(string(data))),
		}
	}

	return data, nil
}

// getJSON は GET して JSON を out にデコードする共通ヘルパー。
func (a *App) getJSON(path string, query url.Values, out interface{}) error {
	data, err := a.doRequest(http.MethodGet, path, query, nil)
	if err != nil {
		return err
	}
	if err := json.Unmarshal(data, out); err != nil {
		return newTransportError(err)
	}
	return nil
}
