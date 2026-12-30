import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ServiceWorker } from "@/components/admin/service-worker";
import { site } from "@/lib/site";
import { fontVariables } from "../fonts";
import "../globals.css";

export const viewport: Viewport = { themeColor: "#1C1D1F" };

export const metadata: Metadata = {
  title: { default: "Admin", template: `%s · ${site.name} admin` },
  robots: { index: false, follow: false },
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: `${site.name} admin`, statusBarStyle: "black" },
  icons: { icon: "/icon.svg", apple: "/icons/admin-180.png" },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-dvh">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
