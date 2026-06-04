package main

import (
	"net/http"
	"net/url"
	"strconv"
)

// postOK は body 無しの POST を実行し {"ok":true} を返す共通ヘルパー。
func (a *App) postOK(path string, query url.Values) (*OkResponse, error) {
	data, err := a.doRequest(http.MethodPost, path, query, nil)
	if err != nil {
		return nil, err
	}
	return unmarshalOK(data)
}

// RemoteRun は /remote/run を実行する。clear: 0/1/2, force: 強制実行。
func (a *App) RemoteRun(clear int, force bool) (*OkResponse, error) {
	q := url.Values{}
	q.Set("clear", strconv.Itoa(clear))
	q.Set("force", boolParam(force))
	return a.postOK("/remote/run", q)
}

// RemoteStop は /remote/stop を実行する。
func (a *App) RemoteStop() (*OkResponse, error) {
	return a.postOK("/remote/stop", nil)
}

// RemotePause は /remote/pause を実行する。force: 強制実行。
func (a *App) RemotePause(force bool) (*OkResponse, error) {
	q := url.Values{}
	q.Set("force", boolParam(force))
	return a.postOK("/remote/pause", q)
}

// RemoteLatchClear は /remote/latch-clear を実行する。
func (a *App) RemoteLatchClear() (*OkResponse, error) {
	return a.postOK("/remote/latch-clear", nil)
}

// RemoteReset は /remote/reset を実行する。
func (a *App) RemoteReset() (*OkResponse, error) {
	return a.postOK("/remote/reset", nil)
}
