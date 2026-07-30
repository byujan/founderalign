import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Supabase serves its Postgres over TLS with a certificate that isn't in
 * Node's default trust store, so node-postgres rejects it under a strict
 * check. The connection stays encrypted; we just don't verify against the
 * system CA bundle. (Prisma's migration engine handles this itself.)
 */
export function makePgAdapter() {
  return new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
    ssl: { rejectUnauthorized: false },
  });
}

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter: makePgAdapter() });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
