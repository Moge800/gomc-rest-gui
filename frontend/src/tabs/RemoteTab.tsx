import {useState} from "react";
import {
    RemoteLatchClear, RemotePause, RemoteReset, RemoteRun, RemoteStop,
} from "../../wailsjs/go/main/App";
import {main} from "../../wailsjs/go/models";
import {run} from "../api";
import {Checkbox, Field, StatusBox} from "../components";
import {useI18n} from "../i18n";

// リモート操作タブ。enable_remote 無効時はボタンを無効化。実行前に確認する。
export default function RemoteTab({info}: { info: main.InfoResponse | null }) {
    const {t} = useI18n();
    const disabled = !(info?.enable_remote ?? false);
    const readonly = info?.readonly ?? false;
    const [clear, setClear] = useState(0);
    const [force, setForce] = useState(false);
    const [result, setResult] = useState("");
    const [err, setErr] = useState("");

    const exec = async (name: string, fn: () => Promise<main.OkResponse>) => {
        if (!window.confirm(t("remote.confirm", {name}))) return;
        setErr(""); setResult("");
        try {
            const r = await run(fn());
            setResult(r.ok ? t("remote.success", {name}) : t("remote.okFalse", {name}));
        } catch (e: any) { setErr(e.message); }
    };

    const blocked = disabled || readonly;

    return (
        <div className="tab-content">
            <h2>{t("remote.heading")}</h2>
            {disabled && <StatusBox kind="error">{t("remote.disabledWarn")}</StatusBox>}
            {readonly && <StatusBox kind="error">{t("remote.readonlyWarn")}</StatusBox>}

            <Field label={t("remote.clear")} hint={t("remote.clearHint")}>
                <select className="input" value={clear} onChange={(e) => setClear(Number(e.target.value))}>
                    <option value={0}>{t("remote.clear0")}</option>
                    <option value={1}>{t("remote.clear1")}</option>
                    <option value={2}>{t("remote.clear2")}</option>
                </select>
            </Field>
            <Checkbox label={t("remote.force")} checked={force} onChange={setForce}/>

            <div className="btn-grid">
                <button className="btn" disabled={blocked} onClick={() => exec("RUN", () => RemoteRun(clear, force))}>RUN</button>
                <button className="btn" disabled={blocked} onClick={() => exec("STOP", () => RemoteStop())}>STOP</button>
                <button className="btn" disabled={blocked} onClick={() => exec("PAUSE", () => RemotePause(force))}>PAUSE</button>
                <button className="btn" disabled={blocked} onClick={() => exec("LATCH CLEAR", () => RemoteLatchClear())}>LATCH CLEAR</button>
                <button className="btn danger" disabled={blocked} onClick={() => exec("RESET", () => RemoteReset())}>RESET</button>
            </div>

            {err && <StatusBox kind="error">{err}</StatusBox>}
            {result && <StatusBox kind="ok">{result}</StatusBox>}
        </div>
    );
}
