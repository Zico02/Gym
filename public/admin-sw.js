// Shows a clear page when the installed admin is opened without a connection.
// It stores nothing: member data must never stay on the phone, and an old list would be misleading.
const offline = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#1c1d1f">
<title>No connection</title>
<style>
  body { margin: 0; min-height: 100dvh; display: grid; place-items: center; background: #1c1d1f; color: #d9dadc; font: 1rem/1.6 system-ui, sans-serif; }
  main { box-sizing: border-box; width: calc(100% - 2.5rem); max-width: 24rem; padding: 1.75rem; background: #2b2d30; border-radius: 2px; }
  h1 { margin: 0 0 .75rem; color: #fff; font-size: 1.75rem; line-height: 1.1; }
  p { margin: 0 0 1.5rem; }
  button { min-height: 2.75rem; padding: .5rem 1.25rem; border: 0; border-radius: 2px; background: #ffc800; color: #1c1d1f; font: inherit; font-weight: 700; }
  button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
</style>
<main>
  <h1>No connection</h1>
  <p>The admin needs internet to show up-to-date members. It reloads when you are back online.</p>
  <button onclick="location.reload()">Try again</button>
</main>
<script>addEventListener("online", () => location.reload())</script>
</html>`;

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate" || event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request).catch(() => new Response(offline, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } })),
  );
});
