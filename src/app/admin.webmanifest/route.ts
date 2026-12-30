import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// Not app/manifest.ts, which would also make the public site install as the admin.
// Not under /admin/ either: browsers fetch it without cookies, so the proxy would send them to the login page.
export function GET() {
  const manifest: MetadataRoute.Manifest = {
    id: "/admin",
    name: `${site.name} admin`,
    short_name: `${site.name} admin`,
    description: "Members, renewals and referrals",
    lang: "en",
    start_url: "/admin",
    scope: "/admin",
    display: "standalone",
    background_color: "#1C1D1F",
    theme_color: "#1C1D1F",
    icons: [
      { src: "/icons/admin-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/admin-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/admin-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return Response.json(manifest, { headers: { "Content-Type": "application/manifest+json" } });
}
