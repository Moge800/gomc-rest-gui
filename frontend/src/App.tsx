import {useEffect, useRef, useState} from "react";
import "./style.css";
import {GetHealth, GetInfo, SetBaseURL} from "../wailsjs/go/main/App";
import {main} from "../wailsjs/go/models";
import {parseError} from "./api";
import {loadSavedBaseURL} from "./config";
import {useI18n} from "./i18n";
import Connection from "./tabs/Connection";
import Dashboard from "./tabs/Dashboard";
import ReadTab from "./tabs/ReadTab";
import WriteTab from "./tabs/WriteTab";
import RandomTab from "./tabs/RandomTab";
import RemoteTab from "./tabs/RemoteTab";
import BatchTab from "./tabs/BatchTab";

const TAB_KEYS = ["connection", "dashboard", "read", "write", "random", "remote", "launcher"] as const;
type Tab = typeof TAB_KEYS[number];

function App() {
    const {t, lang, setLang} = useI18n();
    const [tab, setTab] = useState<Tab>("connection");
    const [info, setInfo] = useState<main.InfoResponse | null>(null);
    const [plcConnected, setPlcConnected] = useState<boolean | null>(null);
    const [connError, setConnError] = useState("");
    // 実行中フラグ。ポーリングで前回が未完了なら次をスキップ（重複防止）。
    const inFlight = useRef(false);

    // 接続情報を取得（readonly / enable_remote の判定に使う）。
    // gomc-rest に繋がれば PLC 接続状態(/health)も取得する。
    const refreshInfo = async () => {
        if (inFlight.current) return;
        inFlight.current = true;
        try {
            const i = await GetInfo();
            setInfo(i);
            setConnError("");
            try {
                const h = await GetHealth();
                setPlcConnected(h.connected);
            } catch {
                setPlcConnected(null);
            }
        } catch (e) {
            setInfo(null);
            setPlcConnected(null);
            setConnError(parseError(e).error);
        } finally {
            inFlight.current = false;
        }
    };

    // 起動時: 保存済み URL を復元してから接続確認。以降は「前回完了後に5秒」で
    // 再確認し、gomc-rest が落ちたら右上の表示も「未接続」に更新する。
    useEffect(() => {
        let stopped = false;
        let timer = 0;
        const loop = async () => {
            await refreshInfo();
            if (!stopped) timer = window.setTimeout(loop, 5000);
        };
        (async () => {
            const saved = loadSavedBaseURL();
            if (saved) await SetBaseURL(saved);
            loop();
        })();
        return () => {
            stopped = true;
            window.clearTimeout(timer);
        };
    }, []);

    const connected = info !== null;

    return (
        <div id="App">
            <header className="topbar">
                <span className="title">{t("app.title")}</span>
                <span className={`conn-dot ${connected ? "on" : "off"}`}/>
                <span className="conn-text">{connected ? t("conn.statusOk") : t("conn.statusOff")}</span>
                {connected && (
                    <>
                        <span className={`conn-dot ${plcConnected ? "on" : "off"}`}/>
                        <span className="conn-text">{plcConnected ? t("conn.plcOk") : t("conn.plcOff")}</span>
                    </>
                )}
                <select className="lang-select" value={lang} onChange={(e) => setLang(e.target.value as any)}
                        aria-label={t("lang.label")}>
                    <option value="ja">日本語</option>
                    <option value="en">English</option>
                </select>
            </header>

            <nav className="tabs">
                {TAB_KEYS.map((k) => (
                    <button key={k} className={`tab ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>
                        {t(`tab.${k}`)}
                    </button>
                ))}
            </nav>

            <main className="panel">
                {tab === "connection" && <Connection info={info} connError={connError} onChanged={refreshInfo}/>}
                {tab === "dashboard" && <Dashboard/>}
                {tab === "read" && <ReadTab/>}
                {tab === "write" && <WriteTab info={info}/>}
                {tab === "random" && <RandomTab info={info}/>}
                {tab === "remote" && <RemoteTab info={info}/>}
                {tab === "launcher" && <BatchTab/>}
            </main>
        </div>
    );
}

export default App;
