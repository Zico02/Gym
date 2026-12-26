import ar from "./ar";
import en from "./en";
import fr, { type Dictionary } from "./fr";

export const languages = ["fr", "en", "ar"] as const;
export type Lang = (typeof languages)[number];
export type { Dictionary };

const dictionaries: Record<Lang, Dictionary> = { fr, en, ar };

export const isLang = (value: string): value is Lang => (languages as readonly string[]).includes(value);
export const getDictionary = (lang: string): Dictionary => dictionaries[isLang(lang) ? lang : "fr"];
export const dirOf = (lang: string) => (lang === "ar" ? "rtl" : "ltr");
