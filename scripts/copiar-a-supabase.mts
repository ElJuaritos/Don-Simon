// Copia la base local (PGlite en .data/pglite) a Supabase, para que el sitio publicado
// muestre lo mismo que ves en local: productos, textos, fotos asignadas, códigos postales…
//
// OJO: BORRA los datos que haya en Supabase y los reemplaza por los locales.
// Pide confirmación escribiendo "si" (o pasa --si para no preguntar).
//
// Uso (con el servidor local detenido, PGlite no admite dos procesos):
//   npm run db:copiar-a-supabase
//   npm run db:subir-fotos        ← después, para subir las fotos a Supabase Storage
// Necesita en .env.local la cadena de Supabase en SUPABASE_DATABASE_URL (o en DATABASE_URL).
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { PGlite } from "@electric-sql/pglite";
import { getTableName, is, sql } from "drizzle-orm";
import { PgTable, getTableConfig } from "drizzle-orm/pg-core";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { migrate as migrarPglite } from "drizzle-orm/pglite/migrator";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import { migrate as migrarPostgres } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "../src/db/schema";

const url = process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL;
if (!url) {
  console.error("Falta SUPABASE_DATABASE_URL (la cadena de Supabase) en .env.local");
  process.exit(1);
}

if (!process.argv.includes("--si")) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const r = await rl.question(
    `Se van a BORRAR los datos de ${new URL(url).hostname} y reemplazar por los de la base local. Escribe "si" para seguir: `,
  );
  rl.close();
  if (r.trim().toLowerCase() !== "si") {
    console.log("Cancelado, no se tocó nada.");
    process.exit(0);
  }
}

// Tablas del esquema, ordenadas para que cada una vaya después de las que referencia
const tablas = (Object.values(schema) as unknown[]).filter((t): t is PgTable => is(t, PgTable));
const dependencias = new Map(
  tablas.map((t) => [t, getTableConfig(t).foreignKeys.map((fk) => fk.reference().foreignTable)]),
);
const ordenadas: PgTable[] = [];
const visitar = (t: PgTable) => {
  if (ordenadas.includes(t)) return;
  for (const d of dependencias.get(t) ?? []) if (d !== t) visitar(d);
  ordenadas.push(t);
};
tablas.forEach(visitar);

const local = drizzlePglite(new PGlite(path.join(process.cwd(), ".data", "pglite")), { schema });
await migrarPglite(local, { migrationsFolder: "drizzle" });

const cliente = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
const remota = drizzlePostgres(cliente, { schema });
await migrarPostgres(remota, { migrationsFolder: "drizzle" });
console.log("✓ Migraciones al día en Supabase");

const nombres = ordenadas.map((t) => `"${getTableName(t)}"`).join(", ");
const LOTE = 500;

await remota.transaction(async (tx) => {
  await tx.execute(sql.raw(`TRUNCATE ${nombres} RESTART IDENTITY CASCADE`));
  for (const tabla of ordenadas) {
    const filas = await local.select().from(tabla);
    for (let i = 0; i < filas.length; i += LOTE) {
      await tx.insert(tabla).values(filas.slice(i, i + LOTE));
    }
    console.log(`  ${getTableName(tabla)}: ${filas.length}`);
  }
  // Los contadores de IDs siguen después del último ID copiado
  const seriales = (await tx.execute(sql`
    SELECT table_name AS tabla, column_name AS columna FROM information_schema.columns
    WHERE table_schema = 'public' AND pg_get_serial_sequence(format('%I', table_name), column_name) IS NOT NULL`)) as unknown as {
    tabla: string;
    columna: string;
  }[];
  for (const { tabla, columna } of seriales) {
    await tx.execute(
      sql.raw(`SELECT setval(pg_get_serial_sequence('"${tabla}"', '${columna}'),
         COALESCE((SELECT MAX("${columna}") FROM "${tabla}"), 1),
         (SELECT MAX("${columna}") FROM "${tabla}") IS NOT NULL)`),
    );
  }
});

await cliente.end();
console.log("✓ Base copiada. Ahora corre: npm run db:subir-fotos");
process.exit(0);
