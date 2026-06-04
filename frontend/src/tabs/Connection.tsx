import {useEffect, useState} from "react";
import {GetBaseURL, SetBaseURL} from "../../wailsjs/go/main/App";
import {main} from "../../wailsjs/go/models";
import {Field, StatusBox} from "../components";
import {saveBaseURL} from "../config";
import {useI18n} from "../i18n";

// 接続設定タブ。gomc-rest の URL を設定し、接続テスト結果を表示する。
export default function Connection({info, connError, onChanged}: {
    info: main.InfoResponse | null;
    connError: string;
    onChanged: () => void;
}) {
    const {t} = useI18n();
    const [url, setUrl] = useState("");
    const [saving, setSaving] = useState(false);
    const [urlErr, setUrlErr] = useState("");

    useEffect(() => {
        GetBaseURL().then(setUrl);
    }, []);

    // http/https かつホスト名を持ち、認証情報・クエリ・フラグメントを含まない URL か。
    // （認証情報の localStorage 保存を防ぎ、baseURL+path 連結が壊れないようにする）
    const isValidUrl = (s: string): boolean => {
        try {
            const u = new URL(s.trim());
            return (u.protocol === "http:" || u.protocol === "https:") &&
                u.hostname !== "" && u.username === "" && u.password === "" &&
                u.search === "" && u.hash === "";
        } catch {
            return false;
        }
    };

    const save = async () => {
        // 保存前に URL 形式を検証。不正なら保存しない。
        if (!isValidUrl(url)) {
            setUrlErr(t("conn.warnUrl"));
            return;
        }
        setUrlErr("");
        setSaving(true);
        try {
            const normalized = await SetBaseURL(url);  // 末尾スラッシュ除去後の値
            saveBaseURL(normalized);                    // localStorage に永続化
            setUrl(normalized);
            await onChanged();
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="tab-content">
            <h2>{t("conn.heading")}</h2>
            <Field label={t("conn.urlLabel")} hint={t("conn.urlHint")}>
                <input className="input" value={url} onChange={(e) => setUrl(e.target.value)}
                       placeholder="http://localhost:8080"/>
            </Field>
            <button className="btn" onClick={save} disabled={saving}>
                {saving ? t("conn.saving") : t("conn.saveBtn")}
            </button>

            {urlErr && <StatusBox kind="error">{urlErr}</StatusBox>}

            {info ? (
                <>
                    <StatusBox kind="ok">{t("conn.ok")}</StatusBox>
                    <table className="kv">
                        <tbody>
                        <tr><th>{t("conn.kv.serverVer")}</th><td>{info.version}</td></tr>
                        <tr><th>{t("conn.kv.gomcproto")}</th><td>{info.gomcprotocol_version}</td></tr>
                        <tr><th>{t("conn.kv.plc")}</th><td>{info.host}:{info.port}</td></tr>
                        <tr><th>{t("conn.kv.fmt")}</th><td>{info.frame} / {info.transport} / {info.mode}</td></tr>
                        <tr><th>{t("conn.kv.listen")}</th><td>{(info.listen_addrs || []).join(", ")}</td></tr>
                        <tr><th>{t("conn.kv.readonly")}</th><td>{info.readonly ? t("conn.readonlyYes") : t("conn.readonlyNo")}</td></tr>
                        <tr><th>{t("conn.kv.remote")}</th><td>{info.enable_remote ? t("conn.remoteOn") : t("conn.remoteOff")}</td></tr>
                        </tbody>
                    </table>
                </>
            ) : (
                <StatusBox kind="error">{connError || t("conn.notConnected")}</StatusBox>
            )}
        </div>
    );
}
