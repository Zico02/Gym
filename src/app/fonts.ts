import { Big_Shoulders, IBM_Plex_Sans_Arabic, Lalezar, Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";

const head = Sofia_Sans_Extra_Condensed({ subsets: ["latin", "latin-ext"], weight: ["900"], variable: "--f-head" });
const body = Sofia_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "700"], variable: "--f-body" });
// adjustFontFallback is off: the generated Latin fallback would otherwise win over the next font in the list.
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "700"], variable: "--f-ar", preload: false, adjustFontFallback: false });
const arabicHead = Lalezar({ subsets: ["arabic"], weight: "400", variable: "--f-ar-head", preload: false, adjustFontFallback: false });

// Only for the lettering on the 3D dumbbell.
const plate = Big_Shoulders({ subsets: ["latin"], weight: ["900"], variable: "--f-plate", preload: false, adjustFontFallback: false });

export const fontVariables = `${head.variable} ${body.variable} ${arabic.variable} ${arabicHead.variable} ${plate.variable}`;
