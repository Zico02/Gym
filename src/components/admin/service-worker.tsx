"use client";

import { useEffect } from "react";

/** Registers the offline page for the admin only. The public site is not affected. */
export function ServiceWorker() {
  useEffect(() => {
    navigator.serviceWorker?.register("/admin-sw.js", { scope: "/admin" }).catch(console.error);
  }, []);
  return null;
}
