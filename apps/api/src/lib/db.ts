// SPDX-License-Identifier: AGPL-3.0-only
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

/**
 * One client per request: Workers can't share a TCP connection across requests,
 * and Hyperdrive pools connections on Cloudflare's side.
 */
export function createPrisma(connectionString: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

export type { PrismaClient };
