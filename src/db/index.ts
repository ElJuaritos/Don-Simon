import { mkdirSync } from "node:fs";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { seed } from "./seed";

// Con DATABASE_URL (Supabase / Postgres) se conecta a ese servidor.
// Sin DATABASE_URL usa PGlite: un Postgres embebido que guarda los datos en
// .data/pglite, así el proyecto corre en local sin instalar nada. La primera vez
// aplica las migraciones y carga datos de ejemplo.

// Ambos drivers exponen la misma API de Drizzle para Postgres.
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

async function crearPostgres(url: string, opciones: { max?: number; idle_timeout?: number } = {}): Promise<Db> {
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const postgres = (await import("postgres")).default;
  const client = postgres(url, { prepare: false, ...opciones });
  return drizzle(client, { schema });
}

async function crearDb(): Promise<Db> {
  if (process.env.DATABASE_URL) return crearPostgres(process.env.DATABASE_URL);

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const carpeta = path.join(process.cwd(), ".data", "pglite");
  mkdirSync(carpeta, { recursive: true });
  const client = new PGlite(carpeta);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  await seed(db);
  return db;
}

const globalForDb = globalThis as unknown as { __dbPromise?: Promise<Db> };

// En Cloudflare Workers una conexión abierta en un request no se puede usar en
// otro, así que ahí se abre una por request (guardada en el contexto del request).
const enWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
const porRequest = new WeakMap<object, Promise<Db>>();

async function getDbWorkers(): Promise<Db> {
  const { getCloudflareContext } = await import("@opennextjs/cloudflare");
  const { ctx } = getCloudflareContext();
  let db = porRequest.get(ctx);
  if (!db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("Falta DATABASE_URL en las variables de Cloudflare.");
    db = crearPostgres(url, { max: 1, idle_timeout: 5 });
    porRequest.set(ctx, db);
  }
  return db;
}

export function getDb(): Promise<Db> {
  if (enWorkers) return getDbWorkers();
  globalForDb.__dbPromise ??= crearDb().catch((e) => {
    // No dejar el error en caché: el siguiente request lo vuelve a intentar
    globalForDb.__dbPromise = undefined;
    throw e;
  });
  return globalForDb.__dbPromise;
}

export { schema };
