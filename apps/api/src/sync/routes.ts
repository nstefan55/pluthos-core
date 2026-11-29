// SPDX-License-Identifier: AGPL-3.0-only
import { batchRequestSchema, checkpointSchema } from "@pluthos/domain";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { Env } from "../env";
import type { PrismaClient } from "../lib/db";
import type { SyncEntity } from "./entity";
import { applyBatch, pullChanges } from "./sync";

/** Set by the session check in front of these routes. */
export interface SyncVariables {
  userId: string;
  prisma: PrismaClient;
}

const pullQuerySchema = z.object({ checkpoint: z.coerce.number().pipe(checkpointSchema).default(0) });

/**
 * `GET /sync?checkpoint=N` and `POST /batch/{entity}` (project spec, API & sync). The caller
 * mounts them behind a session check that sets `userId`; nothing here takes a user id from the client.
 */
export function syncRoutes(entities: Record<string, SyncEntity>, pullLimit = 500) {
  const routes = new Hono<{ Bindings: Env; Variables: SyncVariables }>();

  routes.get("/sync", async (c) => {
    const query = pullQuerySchema.safeParse(c.req.query());
    if (!query.success) return c.json({ error: "Checkpoint must be a whole number" }, 400);
    const response = await pullChanges(c.var.prisma, Object.values(entities), c.var.userId, query.data.checkpoint, pullLimit);
    return c.json(response);
  });

  routes.post(
    "/batch/:entity",
    bodyLimit({ maxSize: 512 * 1024, onError: (c) => c.json({ error: "Batch too large" }, 413) }),
    async (c) => {
      const entity = entities[c.req.param("entity")];
      if (!entity) return c.json({ error: "Not found" }, 404);
      const body = await c.req.json<unknown>().catch(() => undefined);
      const batch = batchRequestSchema.safeParse(body);
      if (!batch.success) return c.json({ error: "Not a valid batch" }, 400);
      return c.json(await applyBatch(c.var.prisma, entity, c.var.userId, batch.data));
    },
  );

  return routes;
}
