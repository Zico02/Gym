import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/public/footer";
import { Header } from "@/components/public/header";
import { Motion } from "@/components/public/motion";
import { WhatsAppButton } from "@/components/public/whatsapp";
import { dirOf, getDictionary, isLang } from "@/content";
import { site } from "@/lib/site";
import { fontVariables } from "../fonts";
import "../globals.css";

export const viewport: Viewport = { themeColor: "#1C1D1F" };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const { meta } = getDictionary(lang);
  const title = `${site.name} | ${meta.title}${site.city.startsWith("[") ? "" : ` ${site.city}`}`;
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${site.name}` },
    description: meta.description,
    openGraph: { title, description: meta.description, siteName: site.name, type: "website", locale: lang, images: [{ url: "/images/og.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function PublicLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = isLang(raw) ? raw : "fr"; // unknown languages still get a styled 404 from the page
  const t = getDictionary(lang);
  return (
    <html lang={lang} dir={dirOf(lang)} className={fontVariables}>
      <body>
        <a href="#main" className="sr-only z-50 bg-gold p-3 font-bold text-ink focus:not-sr-only focus:fixed">{t.nav.skip}</a>
        <Motion>
          <Header lang={lang} nav={t.nav} join={t.join} />
          <main id="main">{children}</main>
          <Footer lang={lang} t={t} />
          <WhatsAppButton label={t.contact.whatsapp} />
        </Motion>
      </body>
    </html>
  );
}
