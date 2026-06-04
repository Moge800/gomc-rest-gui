// 各タブで使う小さな共有 UI 部品。
import {ReactNode, useEffect, useState} from "react";

// StatusBox は処理結果やエラーを表示する箱。kind で色分け。
export function StatusBox({kind, children}: { kind: "ok" | "error" | "info"; children: ReactNode }) {
    if (!children) return null;
    return <pre className={`status status-${kind}`}>{children}</pre>;
}

// Field はラベル付きの入力行。
export function Field({label, hint, children}: { label: string; hint?: string; children: ReactNode }) {
    return (
        <label className="field">
            <span className="field-label">{label}</span>
            {children}
            {hint && <span className="field-hint">{hint}</span>}
        </label>
    );
}

// IntervalInput は自動更新の間隔（秒, 0.1刻み, 0.1〜600）を入力する。
// 小数点付き表示（例 "2.0"）を保つため、テキスト入力＋blur時に正規化する。
const clampSec = (v: number) => Math.min(600, Math.max(0.1, v));

export function IntervalInput({label, sec, onChange}: {
    label: string; sec: number; onChange: (v: number) => void;
}) {
    const [text, setText] = useState(sec.toFixed(1));

    // 親の値が外部変更されたら表示を同期する。
    useEffect(() => {
        setText(sec.toFixed(1));
    }, [sec]);

    const commit = () => {
        const n = clampSec(parseFloat(text) || 0.1);
        onChange(n);
        setText(n.toFixed(1));
    };

    return (
        <label className="checkbox">
            <span>{label}</span>
            <input className="input interval-input" type="text" inputMode="decimal" value={text}
                   onChange={(e) => setText(e.target.value)}
                   onBlur={commit}
                   onKeyDown={(e) => e.key === "Enter" && commit()}/>
        </label>
    );
}

// Checkbox はラベル付きチェックボックス。
export function Checkbox({label, checked, onChange, disabled}: {
    label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean;
}) {
    return (
        <label className="checkbox">
            <input type="checkbox" checked={checked} disabled={disabled}
                   onChange={(e) => onChange(e.target.checked)}/>
            <span>{label}</span>
        </label>
    );
}
