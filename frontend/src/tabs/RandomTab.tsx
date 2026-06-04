import {useState} from "react";
import {RandomRead, RandomWrite} from "../../wailsjs/go/main/App";
import {main} from "../../wailsjs/go/models";
import {run} from "../api";
import {Field, StatusBox} from "../components";
import {useI18n} from "../i18n";

// "D100, D200" → ["D100","D200"]
const splitAddrs = (s: string) => s.split(/[,\n]/).map((x) => x.trim()).filter((x) => x);

// "D100=1234" 行を {addr,value} に変換（数値）
function parseWordEntries(s: string): main.WordEntry[] {
    return splitAddrs(s).map((line) => {
        const [a, v] = line.split("=").map((x) => x.trim());
        return main.WordEntry.createFrom({addr: a, value: Number(v)});
    });
}

// "M0=true" 行を {addr,value} に変換（真偽値）
function parseBitEntries(s: string): main.BitEntry[] {
    return splitAddrs(s).map((line) => {
        const [a, v] = line.split("=").map((x) => x.trim());
        const lv = (v ?? "").toLowerCase();
        return main.BitEntry.createFrom({addr: a, value: lv === "true" || lv === "1" || lv === "on"});
    });
}

export default function RandomTab({info}: { info: main.InfoResponse | null }) {
    const {t} = useI18n();
    const readonly = info?.readonly ?? false;
    const [rWords, setRWords] = useState("D100, D200");
    const [rDwords, setRDwords] = useState("D300");
    const [readRes, setReadRes] = useState<main.RandomReadResponse | null>(null);
    const [wWords, setWWords] = useState("D100=1234");
    const [wDwords, setWDwords] = useState("");
    const [wBits, setWBits] = useState("M0=true");
    const [writeRes, setWriteRes] = useState("");
    const [err, setErr] = useState("");

    const doRead = async () => {
        setErr(""); setReadRes(null);
        try {
            const req = main.RandomReadRequest.createFrom({words: splitAddrs(rWords), dwords: splitAddrs(rDwords)});
            setReadRes(await run(RandomRead(req)));
        } catch (e: any) { setErr(e.message); }
    };

    // 各行が「addr=値」かつ範囲内かを検証し、不正な行だけ返す。
    const badLines = (s: string, kind: "u16" | "u32" | "bool"): string[] =>
        splitAddrs(s).filter((line) => {
            const parts = line.split("=").map((x) => x.trim());
            if (parts.length !== 2) return true;
            const [a, v] = parts;
            if (!a || v === "") return true;
            if (kind === "bool") return !["true", "false", "on", "off", "1", "0"].includes(v.toLowerCase());
            const n = Number(v);
            if (!Number.isInteger(n) || n < 0) return true;
            return kind === "u16" ? n > 65535 : n > 4294967295;
        });

    const doWrite = async () => {
        setErr(""); setWriteRes("");
        const errs: string[] = [];
        if (badLines(wWords, "u16").length) errs.push(t("rand.warnWords"));
        if (badLines(wDwords, "u32").length) errs.push(t("rand.warnDwords"));
        if (badLines(wBits, "bool").length) errs.push(t("rand.warnBits"));
        if (errs.length) { setErr(errs.join("\n")); return; }
        try {
            const req = main.RandomWriteRequest.createFrom({
                words: parseWordEntries(wWords), dwords: parseWordEntries(wDwords), bits: parseBitEntries(wBits),
            });
            const r = await run(RandomWrite(req));
            setWriteRes(r.ok ? t("rand.success") : t("rand.okFalse"));
        } catch (e: any) { setErr(e.message); }
    };

    return (
        <div className="tab-content">
            <h2>{t("rand.heading")}</h2>
            {err && <StatusBox kind="error">{err}</StatusBox>}

            <h3>{t("rand.readHeading")}</h3>
            <Field label={t("rand.words")}><input className="input" value={rWords} onChange={(e) => setRWords(e.target.value)}/></Field>
            <Field label={t("rand.dwords")}><input className="input" value={rDwords} onChange={(e) => setRDwords(e.target.value)}/></Field>
            <button className="btn" onClick={doRead}>{t("rand.readBtn")}</button>
            {readRes && (
                <table className="kv"><tbody>
                    <tr><th>words</th><td>{(readRes.words || []).join(", ")}</td></tr>
                    <tr><th>dwords</th><td>{(readRes.dwords || []).join(", ")}</td></tr>
                </tbody></table>
            )}

            <h3>{t("rand.writeHeading")}</h3>
            {readonly && <StatusBox kind="error">{t("rand.readonlyWarn")}</StatusBox>}
            <Field label={t("rand.wWords")}><textarea className="input" rows={2} value={wWords} onChange={(e) => setWWords(e.target.value)}/></Field>
            <Field label={t("rand.wDwords")}><textarea className="input" rows={2} value={wDwords} onChange={(e) => setWDwords(e.target.value)}/></Field>
            <Field label={t("rand.wBits")}><textarea className="input" rows={2} value={wBits} onChange={(e) => setWBits(e.target.value)}/></Field>
            <button className="btn" onClick={doWrite} disabled={readonly}>{t("rand.writeBtn")}</button>
            {writeRes && <StatusBox kind="ok">{writeRes}</StatusBox>}
        </div>
    );
}
