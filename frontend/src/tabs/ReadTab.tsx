import {useEffect, useRef, useState} from "react";
import {Read} from "../../wailsjs/go/main/App";
import {run} from "../api";
import {Checkbox, Field, IntervalInput, StatusBox} from "../components";
import {useI18n} from "../i18n";

// 読み取りタブ。/read を実行して結果を表に表示する。
export default function ReadTab() {
    const {t} = useI18n();
    const [addr, setAddr] = useState("D100");
    const [count, setCount] = useState(1);
    const [dword, setDword] = useState(false);
    const [sint, setSint] = useState(false);
    const [values, setValues] = useState<any[] | null>(null);
    // 表示用に読み取り実行時の addr / dword を控える（後からフォームを変えても表がズレない）。
    const [shownAddr, setShownAddr] = useState("");
    const [shownDword, setShownDword] = useState(false);
    const [err, setErr] = useState("");
    const [busy, setBusy] = useState(false);
    const [auto, setAuto] = useState(false);
    const [intervalSec, setIntervalSec] = useState(2);

    // 実行中フラグ。自動更新で前回が未完了なら次の tick をスキップし、
    // リクエストの積み上がり（gomc-rest キュー詰まり）を防ぐ。
    const inFlight = useRef(false);

    // clear=false のとき結果を消さずに上書き（自動更新中のちらつき防止）。
    const exec = async (clear = true) => {
        if (inFlight.current) return;
        inFlight.current = true;
        setBusy(true);
        setErr("");
        if (clear) setValues(null);
        try {
            const r = await run(Read(addr.trim(), count, dword, sint));
            setValues(r.values || []);
            setShownAddr(addr.trim());
            setShownDword(dword);
        } catch (e: any) {
            setErr(e.message);
        } finally {
            setBusy(false);
            inFlight.current = false;
        }
    };

    // 自動更新は最新のパラメータで実行するため ref 経由で呼ぶ。
    // 「前回の完了後に n 秒待ってから次を実行」する自己スケジュール方式。
    const execRef = useRef(exec);
    execRef.current = exec;
    useEffect(() => {
        if (!auto) return;
        let stopped = false;
        let timer = 0;
        const loop = async () => {
            await execRef.current(false);
            if (!stopped) timer = window.setTimeout(loop, intervalSec * 1000);
        };
        loop();
        return () => {
            stopped = true;
            window.clearTimeout(timer);
        };
    }, [auto, intervalSec]);

    return (
        <div className="tab-content">
            <h2>{t("read.heading")}</h2>
            <Field label={t("read.addr")} hint={t("common.addrHint")}>
                <input className="input" value={addr} onChange={(e) => setAddr(e.target.value)}/>
            </Field>
            <Field label={t("read.count")} hint={t("read.countHint")}>
                <input className="input" type="number" min={1} max={1024} value={count}
                       onChange={(e) => setCount(Number(e.target.value))}/>
            </Field>
            <div className="row">
                <Checkbox label={t("read.dword")} checked={dword} onChange={setDword}/>
                <Checkbox label={t("read.sint")} checked={sint} onChange={setSint}/>
            </div>
            <div className="row">
                <button className="btn" onClick={() => exec()} disabled={busy}>{busy ? t("read.execing") : t("read.exec")}</button>
                <Checkbox label={t("read.auto")} checked={auto} onChange={setAuto}/>
                <IntervalInput label={t("common.intervalSec")} sec={intervalSec} onChange={setIntervalSec}/>
            </div>

            {err && <StatusBox kind="error">{err}</StatusBox>}

            {values && (
                <table className="values">
                    <thead><tr><th>{t("read.colIdx")}</th><th>{t("read.colAddr")}</th><th>{t("read.colVal")}</th></tr></thead>
                    <tbody>
                    {values.map((v, i) => (
                        <tr key={i}>
                            <td>{i}</td>
                            <td>{shownAddr}{values.length > 1 ? ` +${i * (shownDword ? 2 : 1)}` : ""}</td>
                            <td>{typeof v === "boolean" ? (v ? t("common.on") : t("common.off")) : String(v)}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
