package main

// VersionResponse は /version の応答。
type VersionResponse struct {
	Version string `json:"version"`
}

// InfoResponse は /info の応答。
type InfoResponse struct {
	Version             string   `json:"version"`
	GomcprotocolVersion string   `json:"gomcprotocol_version"`
	Host                string   `json:"host"`
	Port                int      `json:"port"`
	Frame               string   `json:"frame"`
	Transport           string   `json:"transport"`
	Mode                string   `json:"mode"`
	ListenAddrs         []string `json:"listen_addrs"`
	Readonly            bool     `json:"readonly"`
	EnableRemote        bool     `json:"enable_remote"`
}

// HealthResponse は /health の応答。
type HealthResponse struct {
	PLCStatus string `json:"plc_status"`
	Connected bool   `json:"connected"`
}

// MetricsResponse は /metrics の応答。
type MetricsResponse struct {
	ClientRequestCount       int     `json:"client_request_count"`
	BusyCount                int     `json:"busy_count"`
	ClientAvgLatencyMs       float64 `json:"client_avg_latency_ms"`
	ClientRecentAvgLatencyMs float64 `json:"client_recent_avg_latency_ms"`
	QueueLength              int     `json:"queue_length"`
	RequestCount             int     `json:"request_count"`
	ReconnectCount           int     `json:"reconnect_count"`
	TimeoutCount             int     `json:"timeout_count"`
	PLCErrorCount            int     `json:"plc_error_count"`
	AvgLatencyMs             float64 `json:"avg_latency_ms"`
	RecentAvgLatencyMs       float64 `json:"recent_avg_latency_ms"`
}

// GetVersion は /version を取得する。
func (a *App) GetVersion() (*VersionResponse, error) {
	var r VersionResponse
	return &r, a.getJSON("/version", nil, &r)
}

// GetInfo は /info を取得する。
func (a *App) GetInfo() (*InfoResponse, error) {
	var r InfoResponse
	return &r, a.getJSON("/info", nil, &r)
}

// GetHealth は /health を取得する。
func (a *App) GetHealth() (*HealthResponse, error) {
	var r HealthResponse
	return &r, a.getJSON("/health", nil, &r)
}

// GetMetrics は /metrics を取得する。
func (a *App) GetMetrics() (*MetricsResponse, error) {
	var r MetricsResponse
	return &r, a.getJSON("/metrics", nil, &r)
}
