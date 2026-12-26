import "dotenv/config";
import { execSync } from "node:child_process";

export default function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url || !new URL(url).pathname.endsWith("_test")) {
    throw new Error("TEST_DATABASE_URL must point to a database whose name ends in _test (tests wipe it).");
  }
  process.env.DATABASE_URL = url;
  process.env.DIRECT_URL = url;
  execSync("npx prisma migrate deploy", { stdio: "pipe", env: process.env });
}
