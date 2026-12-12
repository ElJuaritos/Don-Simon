// Aplica migraciones y datos de ejemplo en una base Postgres remota (Supabase).
// Uso: npm run db:migrar (toma SUPABASE_DATABASE_URL o DATABASE_URL de .env.local)
// En local (sin DATABASE_URL) no hace falta: la app lo hace sola al arrancar.
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { seed } from "../src/db/seed";

const url = process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL;
if (!url) {
  console.error("Falta SUPABASE_DATABASE_URL (o DATABASE_URL) en .env.local");
  process.exit(1);
}

const client = postgres(url, { max: 1, prepare: false });
const db = drizzle(client, { schema });

await migrate(db, { migrationsFolder: "drizzle" });
console.log("✓ Migraciones aplicadas");
if (process.argv.includes("--seed")) {
  await seed(db);
  console.log("✓ Datos de ejemplo cargados (si la base estaba vacía)");
}
await client.end();
