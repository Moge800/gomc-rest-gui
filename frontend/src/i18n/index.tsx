import {createContext, ReactNode, useContext, useEffect, useState} from "react";
import ja from "./ja";
import en from "./en";

export type Lang = "ja" | "en";
type Vars = Record<string, string | number>;

const dicts: Record<Lang, Record<string, string>> = {ja, en};
const STORAGE_KEY = "gomc-rest-gui.lang";

// {name} 形式のトークンを vars で置換する。
function interpolate(template: string, vars?: Vars): string {
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

// モジュールレベルの現在言語。コンポーネント外（api.ts）から翻訳するために保持する。
let currentLang: Lang = (localStorage.getItem(STORAGE_KEY) as Lang) || "en";

// translate はコンポーネント外でも使える翻訳関数。
export function translate(key: string, vars?: Vars): string {
    const table = dicts[currentLang] || dicts.ja;
    return interpolate(table[key] ?? key, vars);
}

interface I18nCtx {
    lang: Lang;
    setLang: (l: Lang) => void;
    t: (key: string, vars?: Vars) => string;
}

const Ctx = createContext<I18nCtx>({lang: "en", setLang: () => {}, t: translate});

export function I18nProvider({children}: { children: ReactNode }) {
    const [lang, setLangState] = useState<Lang>(currentLang);

    useEffect(() => {
        currentLang = lang;
        localStorage.setItem(STORAGE_KEY, lang);
    }, [lang]);

    const t = (key: string, vars?: Vars) => interpolate((dicts[lang] || dicts.ja)[key] ?? key, vars);

    return <Ctx.Provider value={{lang, setLang: setLangState, t}}>{children}</Ctx.Provider>;
}

export function useI18n() {
    return useContext(Ctx);
}
