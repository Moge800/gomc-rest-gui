package main

import (
	"os"
	"strings"

	wruntime "github.com/wailsapp/wails/v2/pkg/runtime"
)

// PickLogFile はログファイルの保存先をダイアログで選ばせ、パスのみ返す（書き込みはしない）。
// キャンセル時は空文字。
func (a *App) PickLogFile() (string, error) {
	path, err := wruntime.SaveFileDialog(a.ctx, wruntime.SaveDialogOptions{
		DefaultFilename: "gomc-rest.log",
	})
	if err != nil {
		return "", err
	}
	return path, nil
}

// SaveScriptFile は起動スクリプト（.bat / .sh）を保存ダイアログで書き出す。
// キャンセル時は空文字を返す。gomc-rest 通信ではないので素の error を返す。
func (a *App) SaveScriptFile(defaultName, content string) (string, error) {
	path, err := wruntime.SaveFileDialog(a.ctx, wruntime.SaveDialogOptions{
		DefaultFilename: defaultName,
	})
	if err != nil {
		return "", err
	}
	if path == "" {
		return "", nil // キャンセル
	}
	// .sh は実行権限付き(0755)、それ以外は 0644 で書き出す。
	var mode os.FileMode = 0o644
	if strings.HasSuffix(strings.ToLower(path), ".sh") {
		mode = 0o755
	}
	if err := os.WriteFile(path, []byte(content), mode); err != nil {
		return "", err
	}
	return path, nil
}
