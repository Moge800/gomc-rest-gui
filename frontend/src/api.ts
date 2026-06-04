// gomc-rest クライアント呼び出しの薄いラッパーとエラー日本語/英語化。
// Go の APIError は Error() が JSON 文字列を返すため、reject 時に parse して code を得る。
import {translate} from "./i18n";

export interface ApiError {
    status: number;
    code: string;
    error: string;
    end_code?: string;
}

// parseError は Wails の reject 値から ApiError を取り出す。
export function parseError(e: any): ApiError {
    const msg: string = e?.message ?? String(e);
    try {
        const o = JSON.parse(msg);
        if (o && typeof o.code === "string") return o as ApiError;
    } catch {
        /* JSON でない場合は下でフォールバック */
    }
    return {status: 0, code: "unknown", error: msg};
}

// localizedMessage は code 別の分かりやすいメッセージを現在の言語で返す。
export function localizedMessage(err: ApiError): string {
    switch (err.code) {
        case "transport_error":
            return translate("err.transport", {detail: err.error});
        case "bad_request":
            return translate("err.badRequest", {detail: err.error});
        case "forbidden":
            return translate("err.forbidden", {detail: err.error});
        case "busy":
            return translate("err.busy");
        case "connection_error":
            return translate("err.connection", {detail: err.error});
        case "queue_closed":
            return translate("err.queueClosed");
        case "request_canceled":
            return translate("err.canceled");
        case "request_timeout":
            return translate("err.timeout");
        case "plc_error":
            return translate("err.plc", {
                endcode: err.end_code ? translate("err.plcEndcode", {code: err.end_code}) : "",
                detail: err.error,
            });
        default:
            return err.error || translate("err.unknown");
    }
}

// run は API 呼び出しを実行し、成功時は値、失敗時はメッセージ付きで投げ直す。
export async function run<T>(p: Promise<T>): Promise<T> {
    try {
        return await p;
    } catch (e) {
        const err = parseError(e);
        const wrapped = new Error(localizedMessage(err));
        (wrapped as any).api = err;
        throw wrapped;
    }
}
