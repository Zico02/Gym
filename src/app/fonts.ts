import { Barlow, Big_Shoulders, IBM_Plex_Sans_Arabic } from "next/font/google";

const head = Big_Shoulders({ subsets: ["latin", "latin-ext"], weight: ["800", "900"], variable: "--f-head" });
const body = Barlow({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "700"], variable: "--f-body" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "700"], variable: "--f-ar", preload: false, adjustFontFallback: false });

export const fontVariables = `${head.variable} ${body.variable} ${arabic.variable}`;
