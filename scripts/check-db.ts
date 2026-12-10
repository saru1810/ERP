import { config } from "dotenv";
import { Pool } from "pg";

config({ path: ".env.local" });

async function check(name: "DATABASE_URL" | "DIRECT_URL"): Promise<boolean> {
  const raw = process.env[name];
  if (!raw) {
    console.log(`${name}: MISSING in .env.local`);
    return false;
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    console.log(`${name}: not a valid URL. Percent-encode special characters in the password.`);
    return false;
  }

  const target = `${url.hostname}:${url.port || "5432"}`;
  const pool = new Pool({ connectionString: raw, connectionTimeoutMillis: 10000 });
  try {
    const result = await pool.query("select current_user as who");
    console.log(`${name}: OK -> ${target} as "${result.rows[0].who}"`);
    return true;
  } catch (e) {
    const err = e as NodeJS.ErrnoException;
    console.log(`${name}: FAILED -> ${target} (${err.code ?? "error"}: ${err.message})`);
    if (url.hostname.startsWith("db.") && ["ENOTFOUND", "ENETUNREACH", "ETIMEDOUT", "EAI_AGAIN"].includes(err.code ?? "")) {
      console.log("  Hint: the direct host is IPv6-only on the free plan. Use the SESSION pooler string for DIRECT_URL.");
    }
    return false;
  } finally {
    await pool.end();
  }
}

async function main() {
  const app = await check("DATABASE_URL");
  const cli = await check("DIRECT_URL");
  process.exit(app && cli ? 0 : 1);
}

main();
