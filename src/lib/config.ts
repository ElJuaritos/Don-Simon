import "server-only";

// Variables que el sitio publicado (Cloudflare) necesita para funcionar.
// En local no se exige ninguna: sin DATABASE_URL se usa PGlite.
// Pasos para capturarlas: docs/10-publicar-en-cloudflare.md, paso 3.
export const VARIABLES_REQUERIDAS = [
  "DATABASE_URL",
  "SITE_URL",
  "ADMIN_PASSWORD",
  "SESSION_SECRET",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "SUPABASE_URL",
  "SUPABASE_SECRET_KEY",
] as const;

export const enWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

/** Estado de cada variable requerida: solo si está y si su formato se ve bien, nunca el valor. */
export function revisarVariables() {
  const problemas: Record<string, string> = {};
  for (const nombre of VARIABLES_REQUERIDAS) {
    const valor = process.env[nombre]?.trim();
    if (!valor) problemas[nombre] = "falta";
  }
  const db = process.env.DATABASE_URL?.trim();
  if (db && !/^postgres(ql)?:\/\//.test(db)) problemas.DATABASE_URL = "debe empezar con postgresql://";
  const sesion = process.env.SESSION_SECRET?.trim();
  if (sesion && sesion.length < 32) problemas.SESSION_SECRET = "debe tener al menos 32 caracteres";
  const sitio = process.env.SITE_URL?.trim();
  if (sitio && !/^https?:\/\//.test(sitio)) problemas.SITE_URL = "debe empezar con https://";
  return problemas;
}

/** Variables que faltan o están mal, solo en Cloudflare. En local devuelve una lista vacía. */
export function variablesConProblema(): string[] {
  if (!enWorkers) return [];
  return Object.keys(revisarVariables());
}

/** Quita de un mensaje de error cualquier cadena de conexión o llave que pudiera traer. */
export function limpiarMensaje(mensaje: string) {
  return mensaje
    .replace(/postgres(ql)?:\/\/\S+/g, "postgresql://***")
    .replace(/(sk|rk|whsec|sb_secret)_\w+/g, "$1_***");
}
