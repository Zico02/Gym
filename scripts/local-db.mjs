// Runs a self-contained PostgreSQL for development. Data lives in .localdb/.
// Not for production: use a managed PostgreSQL there.
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";

const PORT = 54329;
const dataDir = path.resolve(".localdb");
const fresh = !existsSync(path.join(dataDir, "PG_VERSION"));

if (process.platform === "win32") await startWindows();
else await startWithLibrary();

if (fresh) {
  const client = new pg.Client({ host: "localhost", port: PORT, user: "gym", password: "gym", database: "postgres" });
  await client.connect();
  await client.query("CREATE DATABASE gym");
  await client.query("CREATE DATABASE gym_test");
  await client.end();
}
console.log(`PostgreSQL ready on localhost:${PORT} (Ctrl+C to stop)`);

async function startWithLibrary() {
  const db = new EmbeddedPostgres({
    databaseDir: dataDir, user: "gym", password: "gym", port: PORT, persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"], onLog: () => {}, onError: (e) => e && console.error(String(e)),
  });
  if (fresh) await db.initialise();
  await db.start();
  onExit(() => db.stop());
}

/** PostgreSQL fails on Windows paths over 260 characters, so its programs run from a short folder. */
async function startWindows() {
  const entry = createRequire(import.meta.url).resolve("@embedded-postgres/windows-x64");
  const source = path.resolve(path.dirname(entry), "..", "native");
  let home = source;
  if (source.length > 120) {
    home = path.join(os.tmpdir(), "gym-postgres");
    if (!existsSync(home)) {
      const partial = `${home}-${process.pid}`;
      cpSync(source, partial, { recursive: true });
      renameSync(partial, home);
    }
  }
  const bin = (name) => path.join(home, "bin", `${name}.exe`);
  if (fresh) {
    const passwordFile = path.join(os.tmpdir(), `gym-pw-${process.pid}`);
    writeFileSync(passwordFile, "gym\n");
    const init = spawnSync(bin("initdb"), [
      "-D", dataDir, "-U", "gym", "-A", "scram-sha-256", `--pwfile=${passwordFile}`, "--encoding=UTF8", "--locale=C",
    ], { encoding: "utf8" });
    rmSync(passwordFile);
    if (init.status !== 0) throw new Error(init.stderr || String(init.error));
  }
  const server = spawn(bin("postgres"), ["-D", dataDir, "-p", String(PORT), "-c", "listen_addresses=localhost"]);
  await new Promise((resolve, reject) => {
    let log = "";
    const onData = (chunk) => {
      log = (log + chunk).slice(-4000);
      if (log.includes("ready to accept connections")) resolve();
    };
    server.stderr.on("data", onData);
    server.stdout.on("data", onData);
    server.on("error", reject);
    server.on("exit", (code) => {
      reject(new Error(`PostgreSQL stopped (code ${code}).\n${log}`));
      process.exit(code ?? 1);
    });
  });
  onExit(() => spawnSync(bin("pg_ctl"), ["stop", "-D", dataDir, "-m", "fast"]));
}

function onExit(stop) {
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, async () => { await stop(); process.exit(0); });
}
