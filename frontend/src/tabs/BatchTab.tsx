import {useMemo, useState} from "react";
import {PickLogFile, SaveScriptFile} from "../../wailsjs/go/main/App";
import {buildScript, DEFAULTS, defaultExe, defaultScriptName, LauncherConfig, Target} from "../batgen";
import {Checkbox, Field, StatusBox} from "../components";
import {useI18n} from "../i18n";

const LEVELS = ["debug", "info", "warn", "error"];

// 起動スクリプト生成タブ。gomc-rest 起動用 .bat / .sh を作る（接続不要）。
export default function BatchTab() {
    const {t} = useI18n();
    const [target, setTarget] = useState<Target>("windows");
    const [cfg, setCfg] = useState<LauncherConfig>({...DEFAULTS, exeName: ""});
    const [status, setStatus] = useState("");
    const set = (k: keyof LauncherConfig, v: any) => setCfg((c) => ({...c, [k]: v}));

    const script = useMemo(() => buildScript(cfg, target), [cfg, target]);

    // 軽いバリデーション（警告のみ）
    const warnings = useMemo(() => {
        const w: string[] = [];
        if (!cfg.host.trim()) w.push(t("launcher.warnHost"));
        const p = Number(cfg.port);
        if (!Number.isInteger(p) || p < 1 || p > 65535) w.push(t("launcher.warnPort"));
        const q = Number(cfg.queueSize);
        if (!Number.isInteger(q) || q < 1) w.push(t("launcher.warnQueue"));
        if (cfg.frame === "4e" && cfg.transport === "udp") w.push(t("launcher.warn4eUdp"));
        if (cfg.timeout.trim() && !/^(\d+(\.\d+)?(ns|us|ms|s|m|h))+$/.test(cfg.timeout.trim()))
            w.push(t("launcher.warnTimeout"));
        return w;
    }, [cfg, t]);

    const save = async () => {
        try {
            const path = await SaveScriptFile(defaultScriptName(target), script);
            setStatus(path ? t("launcher.saved", {path}) : t("launcher.canceled"));
        } catch (e: any) {
            setStatus(e?.message || String(e));
        }
    };

    const copy = async () => {
        await navigator.clipboard.writeText(script);
        setStatus(t("launcher.copied"));
    };

    const pickLog = async () => {
        const path = await PickLogFile();
        if (path) set("logFile", path);
    };

    return (
        <div className="tab-content">
            <h2>{t("launcher.heading")}</h2>
            <p className="field-hint">{t("launcher.desc")}</p>

            <Field label={t("launcher.os")}>
                <select className="input" value={target} onChange={(e) => setTarget(e.target.value as Target)}>
                    <option value="windows">{t("launcher.osWindows")}</option>
                    <option value="linux">{t("launcher.osLinux")}</option>
                </select>
            </Field>
            <Field label={t("launcher.exeName")}>
                <input className="input" value={cfg.exeName} placeholder={defaultExe(target)}
                       onChange={(e) => set("exeName", e.target.value)}/>
            </Field>

            <div className="row">
                <Field label={t("launcher.host")}>
                    <input className="input" value={cfg.host} onChange={(e) => set("host", e.target.value)}/>
                </Field>
                <Field label={t("launcher.port")}>
                    <input className="input" value={cfg.port} onChange={(e) => set("port", e.target.value)}/>
                </Field>
                <Field label={t("launcher.listen")}>
                    <input className="input" value={cfg.listen} onChange={(e) => set("listen", e.target.value)}/>
                </Field>
            </div>

            <div className="row">
                <Field label={t("launcher.frame")}>
                    <select className="input" value={cfg.frame} onChange={(e) => set("frame", e.target.value)}>
                        <option value="3e">3e</option><option value="4e">4e</option>
                    </select>
                </Field>
                <Field label={t("launcher.transport")}>
                    <select className="input" value={cfg.transport} onChange={(e) => set("transport", e.target.value)}>
                        <option value="tcp">tcp</option><option value="udp">udp</option>
                    </select>
                </Field>
                <Field label={t("launcher.mode")}>
                    <select className="input" value={cfg.mode} onChange={(e) => set("mode", e.target.value)}>
                        <option value="binary">binary</option><option value="ascii">ascii</option>
                    </select>
                </Field>
            </div>

            <div className="row">
                <Field label={t("launcher.queueSize")}>
                    <input className="input" value={cfg.queueSize} onChange={(e) => set("queueSize", e.target.value)}/>
                </Field>
                <Field label={t("launcher.timeout")}>
                    <input className="input" value={cfg.timeout} onChange={(e) => set("timeout", e.target.value)}/>
                </Field>
            </div>

            <div className="row">
                <Checkbox label={t("launcher.readonly")} checked={cfg.readonly} onChange={(v) => set("readonly", v)}/>
                <Checkbox label={t("launcher.enableRemote")} checked={cfg.enableRemote} onChange={(v) => set("enableRemote", v)}/>
            </div>

            <Field label={t("launcher.logFile")}>
                <div className="row">
                    <input className="input" value={cfg.logFile} onChange={(e) => set("logFile", e.target.value)}/>
                    <button className="btn" onClick={pickLog}>{t("launcher.browse")}</button>
                </div>
            </Field>
            <div className="row">
                <Field label={t("launcher.logLevel")}>
                    <select className="input" value={cfg.logLevel} onChange={(e) => set("logLevel", e.target.value)}>
                        {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                </Field>
                <Field label={t("launcher.logFileLevel")}>
                    <select className="input" value={cfg.logFileLevel} onChange={(e) => set("logFileLevel", e.target.value)}>
                        {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                </Field>
            </div>

            {warnings.map((w, i) => <StatusBox key={i} kind="error">{w}</StatusBox>)}

            <h3>{t("launcher.preview")}</h3>
            <pre className="status status-info">{script}</pre>
            {target === "linux" && <p className="field-hint">{t("launcher.chmodNote")}</p>}

            <div className="row">
                <button className="btn" onClick={save}>{t("launcher.save")}</button>
                <button className="btn" onClick={copy}>{t("launcher.copy")}</button>
            </div>
            {status && <StatusBox kind="ok">{status}</StatusBox>}
        </div>
    );
}
