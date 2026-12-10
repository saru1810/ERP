import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Prisma 7 does not load env files itself. Next.js keeps secrets in .env.local.
config({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // The Prisma CLI (migrate, db push) must use the DIRECT (non-pooled) connection.
    url: env("DIRECT_URL"),
  },
});
