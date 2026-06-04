// 接続先 URL を localStorage に永続化する（言語設定と同じ方式）。
const KEY = "gomc-rest-gui.baseURL";

export function loadSavedBaseURL(): string {
    return localStorage.getItem(KEY) || "";
}

export function saveBaseURL(url: string): void {
    localStorage.setItem(KEY, url);
}
