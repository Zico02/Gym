import { getDictionary, type Lang } from "@/content";

export const formatMoney = (amount: number, lang: Lang) =>
  `${new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US").format(amount)}\u00a0${getDictionary(lang).currency}`;
