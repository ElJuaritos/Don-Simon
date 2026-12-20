import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { VARIABLES_REQUERIDAS, enWorkers, limpiarMensaje, revisarVariables } from "@/lib/config";

export const dynamic = "force-dynamic";

// Diagnóstico del sitio publicado: dice qué variables faltan y si la base responde.
// Nunca muestra valores, solo si están. Abrir /api/estado cuando el sitio dé error.
export async function GET() {
  const problemas = enWorkers ? revisarVariables() : {};
  const variables = Object.fromEntries(
    VARIABLES_REQUERIDAS.map((n) => [n, problemas[n] ?? (process.env[n] ? "ok" : enWorkers ? "falta" : "no se usa en local")]),
  );

  let baseDeDatos: Record<string, unknown>;
  try {
    const db = await getDb();
    await db.execute(sql`select 1`);
    try {
      const productos = await db.execute<{ n: number }>(sql`select count(*)::int as n from productos`);
      const filas = Array.isArray(productos) ? productos : (productos as { rows: { n: number }[] }).rows;
      baseDeDatos = { conexion: "ok", productos: filas[0]?.n ?? 0 };
    } catch (e) {
      baseDeDatos = {
        conexion: "ok",
        tablas: "faltan: corre npm run db:copiar-a-supabase (docs/10-publicar-en-cloudflare.md, paso 1)",
        error: limpiarMensaje(errorComoTexto(e)),
      };
    }
  } catch (e) {
    baseDeDatos = { conexion: "falla", error: limpiarMensaje(errorComoTexto(e)) };
  }

  const ok = Object.keys(problemas).length === 0 && baseDeDatos.conexion === "ok" && !("tablas" in baseDeDatos);
  return Response.json(
    { ok, entorno: enWorkers ? "cloudflare" : "local", variables, baseDeDatos },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}

function errorComoTexto(e: unknown): string {
  if (e instanceof Error) {
    const causa = e.cause instanceof Error ? ` (${e.cause.message})` : "";
    const codigo = "code" in e && e.code ? ` [${String(e.code)}]` : "";
    return `${e.message}${codigo}${causa}`;
  }
  return String(e);
}
