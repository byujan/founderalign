import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Migrations run over a direct connection (Supabase: port 5432).
    // Runtime queries use DATABASE_URL (the pooler) via the pg adapter.
    url: process.env.DIRECT_URL || process.env.DATABASE_URL!,
  },
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
});
