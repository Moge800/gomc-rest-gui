package main

import "encoding/json"

// unmarshalInto は POST 応答 body を out にデコードする。
func unmarshalInto(data []byte, out interface{}) error {
	if err := json.Unmarshal(data, out); err != nil {
		return newTransportError(err)
	}
	return nil
}

// unmarshalOK は {"ok":true} 応答をデコードする。
func unmarshalOK(data []byte) (*OkResponse, error) {
	var r OkResponse
	if err := unmarshalInto(data, &r); err != nil {
		return nil, err
	}
	return &r, nil
}
