import { site } from "@/lib/site";

/** The crowned shield from the sign above the door. */
export function Crest({ className = "h-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 60" className={className} aria-hidden="true">
      <path fill="#FFC800" d="M5 16 2 4l8 5 4-8 6 7 4-8 4 8 6-7 4 8 8-5-3 12z" />
      <path fill="#FFC800" d="M4 19h40v19c0 10-9 17-20 22C13 55 4 48 4 38z" />
      <path fill="#1C1D1F" d="M8 23h32v15c0 7.500-7 13-16 17.500C15 51 8 45.500 8 38z" />
      <path fill="#FFC800" d="M21.500 32.500h-4V31h-3v10h3v-3h-1.500v-3h5.500v7.500l-2.500 2h-5.500l-2.500-2v-13l2.500-2H19l2.500 2zM24 44.500v-17h4l2.250 6 2.250-6h4v17h-3.500v-9l-1.500 4h-2.500l-1.500-4v9z" />
    </svg>
  );
}

export const Logo = () => (
  <span className="flex items-center gap-2.5">
    <Crest />
    <span className="font-head text-2xl font-black tracking-wide text-white">{site.name}</span>
  </span>
);
