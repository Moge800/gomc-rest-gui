import {useEffect, useRef, useState} from "react";
import {Write} from "../../wailsjs/go/main/App";
import {main} from "../../wailsjs/go/models";
import {run} from "../api";
import {Checkbox, Field, IntervalInput, StatusBox} from "../components";
import {useI18n} from "../i18n";

// 書き込みタブ。/write を実行する。readonly 時は警告して無効化。
export default function WriteTab({info}: { info: main.InfoResponse | null }) {
    const {t} = useI18n();
    const [addr, setAddr] = useState("D100");
    const [valType, setValType] = useState<"word" | "bit">("word");
    const [dword, setDword] = useState(false);
    const [sint, setSint] = useState(false);
    const [text, setText] = useState("10, 20, 30");
    const [result, setResult] = useState("");
    const [err, setErr] = useState("");
    const [busy, setBusy] = useState(false);
    const [auto, setAuto] = useState(false);
    const [intervalSec, setIntervalSec] = useState(2);

    const readonly = info?.readonly ?? false;

    // 入力文字列を値配列に変換する。不正入力は例外を投げる。
    const BIT_TOKENS = ["true", "false", "on", "off", "1", "0"];
    const parseValues = (): any[] => {
        const parts = text.split(",").map((s) => s.trim()).filter((s) => s.length > 0);
        if (valType === "bit") {
            if (parts.some((p) => !BIT_TOKENS.includes(p.toLowerCase()))) {
                throw new Error(t("write.warnBit"));
            }
            return parts.map((p) => p === "1" || ["true", "on"].includes(p.toLowerCase()));
        }
        // word: dword/sint に応じた整数＋許容範囲で検証する。
        const [min, max] = dword
            ? (sint ? [-2147483648, 2147483647] : [0, 4294967295])
            : (sint ? [-32768, 32767] : [0, 65535]);
        const nums = parts.map((p) => Number(p));
        if (parts.some((p, i) => p === "" || !Number.isInteger(nums[i]) || nums[i] < min || nums[i] > max)) {
            throw new Error(t("write.warnRange", {min, max}));
        }
        return nums;
    };

    // 実行中フラグ。連続書き込みで前回が未完了なら次の tick をスキップする。
    const inFlight = useRef(false);

    const exec = async () => {
        if (inFlight.current) return;
        inFlight.current = true;
        setBusy(true);
        setErr("");
        setResult("");
        try {
            const vals = parseValues();
            const r = await run(Write(addr.trim(), valType === "word" && dword, valType === "word" && sint, vals));
            setResult(r.ok ? t("write.success") : t("write.okFalse"));
        } catch (e: any) {
            setErr(e.message);
        } finally {
            setBusy(false);
            inFlight.current = false;
        }
    };

    // 連続書き込み。最新のパラメータで実行するため ref 経由で呼ぶ。
    // 「前回の完了後に n 秒待ってから次を実行」する自己スケジュール方式。
    const execRef = useRef(exec);
    execRef.current = exec;
    useEffect(() => {
        if (!auto || readonly) return;
        let stopped = false;
        let timer = 0;
        const loop = async () => {
            await execRef.current();
            if (!stopped) timer = window.setTimeout(loop, intervalSec * 1000);
        };
        loop();
        return () => {
            stopped = true;
            window.clearTimeout(timer);
        };
    }, [auto, readonly, intervalSec]);

    return (
        <div className="tab-content">
            <h2>{t("write.heading")}</h2>
            {readonly && <StatusBox kind="error">{t("write.readonlyWarn")}</StatusBox>}

            <Field label={t("write.addr")} hint={t("common.addrHint")}>
                <input className="input" value={addr} onChange={(e) => setAddr(e.target.value)}/>
            </Field>
            <Field label={t("write.valType")}>
                <select className="input" value={valType} onChange={(e) => setValType(e.target.value as any)}>
                    <option value="word">{t("write.word")}</option>
                    <option value="bit">{t("write.bit")}</option>
                </select>
            </Field>
            {valType === "word" && (
                <div className="row">
                    <Checkbox label={t("write.dword")} checked={dword} onChange={setDword}/>
                    <Checkbox label={t("write.sint")} checked={sint} onChange={setSint}/>
                </div>
            )}
            <Field label={t("write.values")}
                   hint={valType === "word" ? t("write.valuesHintWord") : t("write.valuesHintBit")}>
                <input className="input" value={text} onChange={(e) => setText(e.target.value)}/>
            </Field>
            <div className="row">
                <button className="btn" onClick={exec} disabled={busy || readonly}>
                    {busy ? t("write.execing") : t("write.exec")}
                </button>
                <Checkbox label={t("write.auto")} checked={auto} onChange={setAuto} disabled={readonly}/>
                <IntervalInput label={t("common.intervalSec")} sec={intervalSec} onChange={setIntervalSec}/>
            </div>

            {err && <StatusBox kind="error">{err}</StatusBox>}
            {result && <StatusBox kind="ok">{result}</StatusBox>}
        </div>
    );
}
