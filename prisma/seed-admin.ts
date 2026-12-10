import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { generateTemporaryPassword, hashPassword } from "../lib/auth/password";

config({ path: ".env.local" });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing from .env.local");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    const existing = await prisma.user.findFirst({
      where: { role: "ADMIN" },
      select: { username: true },
    });
    if (existing) {
      console.log(`An ADMIN account already exists ("${existing.username}"). Nothing to do.`);
      return;
    }

    const temporaryPassword = generateTemporaryPassword();
    const admin = await prisma.user.create({
      data: {
        username: "admin",
        passwordHash: await hashPassword(temporaryPassword),
        role: "ADMIN",
        mustChangePassword: true,
      },
    });
    await prisma.auditLog.create({
      data: { action: "ADMIN_SEEDED", entity: "User", entityId: admin.id },
    });

    console.log("\nFirst admin created. This password is shown ONCE. Copy it now.\n");
    console.log("  username: admin");
    console.log(`  password: ${temporaryPassword}\n`);
    console.log("You will be asked to change it at first login.\n");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("Seeding failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
