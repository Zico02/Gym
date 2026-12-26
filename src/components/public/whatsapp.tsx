import { site } from "@/lib/site";

const box = "fixed end-4 bottom-4 z-30 flex min-h-14 items-center gap-2 rounded-sm bg-gold px-4 font-bold text-ink shadow-[0_6px_24px_#0009]";

export function WhatsAppButton({ label }: { label: string }) {
  if (!site.whatsapp) {
    // Reminder for the developer only: a live site without a number shows nothing.
    return process.env.NODE_ENV === "development" ? <p className={box} dir="ltr">WhatsApp: add the number in src/lib/site.ts</p> : null;
  }
  return (
    <a href={`https://wa.me/${site.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label={label} className={`${box} hover:bg-[#ffd84a]`}>
      <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true">
        <path d="M12 2a9.900 9.900 0 0 0-8.500 15L2 22l5.200-1.400A10 10 0 1 0 12 2m0 18.200a8.200 8.200 0 0 1-4.200-1.150l-.3-.2-3.100.8.850-3-.2-.3A8.200 8.200 0 1 1 12 20.200m4.500-6.100c-.25-.13-1.450-.72-1.700-.8s-.4-.12-.55.13-.63.8-.78.950-.29.180-.53.060a6.700 6.700 0 0 1-3.350-2.930c-.25-.43.25-.4.720-1.340a.45.45 0 0 0 0-.43c-.06-.13-.55-1.330-.76-1.820s-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.300 2.700 2.700 0 0 0-.85 2.030 4.750 4.750 0 0 0 1 2.520 10.800 10.800 0 0 0 4.150 3.670c1.550.67 2.150.72 2.930.61a2.500 2.500 0 0 0 1.640-1.160 2 2 0 0 0 .14-1.160c-.06-.1-.22-.16-.47-.28" />
      </svg>
      <span className="max-sm:hidden">WhatsApp</span>
    </a>
  );
}
