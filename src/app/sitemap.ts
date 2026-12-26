import type { MetadataRoute } from "next";
import { languages } from "@/content";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/join"].flatMap((path) => languages.map((l) => ({
    url: `${site.url}/${l}${path}`,
    alternates: { languages: Object.fromEntries(languages.map((x) => [x, `${site.url}/${x}${path}`])) },
  })));
}
