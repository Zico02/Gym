import type { Metadata } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "404" };

export default function GlobalNotFound() {
  return (
    <html lang="fr" className={fontVariables}>
      <body className="grid min-h-dvh place-items-center p-6">
        <main>
          <h1 className="mb-4 text-6xl text-white">Page introuvable</h1>
          <p className="mb-8" lang="en">Page not found</p>
          <a className="btn btn-gold" href="/">Accueil / Home</a>
        </main>
      </body>
    </html>
  );
}
