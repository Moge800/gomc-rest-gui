import {useEffect, useRef, useState} from "react";
import {GetHealth, GetMetrics} from "../../wailsjs/go/main/App";
import {main} from "../../wailsjs/go/models";
import {run} from "../api";
import {Checkbox, IntervalInput, StatusBox} from "../components";
import {useI18n} from "../i18n";

// ダッシュボードタブ。/health と /metrics を表示し、任意で自動更新する。
export default function Dashboard() {
    const {t} = useI18n();
    const [health, setHealth] = useState<main.HealthResponse | null>(null);
    const [metrics, setMetrics] = useState<main.MetricsResponse | null>(null);
    const [err, setErr] = useState("");
    const [auto, setAuto] = useState(false);
    const [intervalSec, setIntervalSec] = useState(2);
    const timer = useRef<number | null>(null);
    // 実行中フラグ。自動更新で前回が未完了なら次の tick をスキップする。
    const inFlight = useRef(false);

    const refresh = async () => {
        if (inFlight.current) return;
        inFlight.current = true;
        try {
            setHealth(await run(GetHealth()));
            setMetrics(await run(GetMetrics()));
            setErr("");
        } catch (e: any) {
            setErr(e.message);
        } finally {
            inFlight.current = false;
        }
    };

    useEffect(() => {
        refresh();
    }, []);

    // 「前回の完了後に n 秒待ってから次を実行」する自己スケジュール方式。
    const refreshRef = useRef(refresh);
    refreshRef.current = refresh;
    useEffect(() => {
        if (!auto) return;
        let stopped = false;
        const loop = async () => {
            await refreshRef.current();
            if (!stopped) timer.current = window.setTimeout(loop, intervalSec * 1000);
        };
        loop();
        return () => {
            stopped = true;
            if (timer.current) window.clearTimeout(timer.current);
        };
    }, [auto, intervalSec]);

    const m = metrics;
    return (
        <div className="tab-content">
            <h2>{t("dash.heading")}</h2>
            <div className="row">
                <button className="btn" onClick={refresh}>{t("dash.refresh")}</button>
                <Checkbox label={t("dash.auto")} checked={auto} onChange={setAuto}/>
                <IntervalInput label={t("common.intervalSec")} sec={intervalSec} onChange={setIntervalSec}/>
            </div>

            {err && <StatusBox kind="error">{err}</StatusBox>}

            {health && (
                <div className={`health-card ${health.connected ? "on" : "off"}`}>
                    {t("dash.plcLabel", {
                        state: health.connected ? t("dash.plcConnected") : t("dash.plcDisconnected"),
                        status: health.plc_status,
                    })}
                </div>
            )}

            {m && (
                <table className="kv">
                    <tbody>
                    <tr><th>{t("dash.m.clientReq")}</th><td>{m.client_request_count}</td></tr>
                    <tr><th>{t("dash.m.busy")}</th><td>{m.busy_count}</td></tr>
                    <tr><th>{t("dash.m.queue")}</th><td>{m.queue_length}</td></tr>
                    <tr><th>{t("dash.m.plcReq")}</th><td>{m.request_count}</td></tr>
                    <tr><th>{t("dash.m.reconnect")}</th><td>{m.reconnect_count}</td></tr>
                    <tr><th>{t("dash.m.timeout")}</th><td>{m.timeout_count}</td></tr>
                    <tr><th>{t("dash.m.plcErr")}</th><td>{m.plc_error_count}</td></tr>
                    <tr><th>{t("dash.m.latClient")}</th>
                        <td>{t("dash.m.latFmt", {avg: m.client_avg_latency_ms, recent: m.client_recent_avg_latency_ms})}</td></tr>
                    <tr><th>{t("dash.m.latPlc")}</th>
                        <td>{t("dash.m.latFmt", {avg: m.avg_latency_ms, recent: m.recent_avg_latency_ms})}</td></tr>
                    </tbody>
                </table>
            )}
        </div>
    );
}
