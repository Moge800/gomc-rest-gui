package main

import (
	"net/http"
	"net/url"
	"strconv"
)

// OkResponse は書き込み系の成功応答 {"ok":true}。
type OkResponse struct {
	OK bool `json:"ok"`
}

// ReadResponse は /read の応答。values はワードなら数値、ビットなら真偽値の配列。
type ReadResponse struct {
	Values []interface{} `json:"values"`
}

// boolParam は gomc-rest 仕様に合わせ "true"/"false" を返す。
func boolParam(b bool) string {
	if b {
		return "true"
	}
	return "false"
}

// Read は /read を実行する。
func (a *App) Read(addr string, count int, dword, sint bool) (*ReadResponse, error) {
	q := url.Values{}
	q.Set("addr", addr)
	q.Set("count", strconv.Itoa(count))
	q.Set("dword", boolParam(dword))
	q.Set("sint", boolParam(sint))

	var r ReadResponse
	return &r, a.getJSON("/read", q, &r)
}

// writeBody は /write のリクエスト body。
type writeBody struct {
	Values []interface{} `json:"values"`
}

// Write は /write を実行する。values は数値配列または真偽値配列。
func (a *App) Write(addr string, dword, sint bool, values []interface{}) (*OkResponse, error) {
	q := url.Values{}
	q.Set("addr", addr)
	q.Set("dword", boolParam(dword))
	q.Set("sint", boolParam(sint))

	data, err := a.doRequest(http.MethodPost, "/write", q, writeBody{Values: values})
	if err != nil {
		return nil, err
	}
	return unmarshalOK(data)
}

// RandomReadRequest は /random-read のリクエスト。
type RandomReadRequest struct {
	Words  []string `json:"words"`
	Dwords []string `json:"dwords"`
}

// RandomReadResponse は /random-read の応答。
type RandomReadResponse struct {
	Words  []int64 `json:"words"`
	Dwords []int64 `json:"dwords"`
}

// RandomRead は /random-read を実行する。
func (a *App) RandomRead(req RandomReadRequest) (*RandomReadResponse, error) {
	data, err := a.doRequest(http.MethodPost, "/random-read", nil, req)
	if err != nil {
		return nil, err
	}
	var r RandomReadResponse
	if e := unmarshalInto(data, &r); e != nil {
		return nil, e
	}
	return &r, nil
}

// WordEntry はワード/ダブルワードのランダム書き込み 1 件。
type WordEntry struct {
	Addr  string `json:"addr"`
	Value int64  `json:"value"`
}

// BitEntry はビットのランダム書き込み 1 件。
type BitEntry struct {
	Addr  string `json:"addr"`
	Value bool   `json:"value"`
}

// RandomWriteRequest は /random-write のリクエスト。
type RandomWriteRequest struct {
	Words  []WordEntry `json:"words,omitempty"`
	Dwords []WordEntry `json:"dwords,omitempty"`
	Bits   []BitEntry  `json:"bits,omitempty"`
}

// RandomWrite は /random-write を実行する。
func (a *App) RandomWrite(req RandomWriteRequest) (*OkResponse, error) {
	data, err := a.doRequest(http.MethodPost, "/random-write", nil, req)
	if err != nil {
		return nil, err
	}
	return unmarshalOK(data)
}
