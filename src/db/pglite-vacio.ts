// Sustituto de @electric-sql/pglite en el build de Cloudflare (ver next.config.ts).
// Allá siempre hay DATABASE_URL, así que PGlite nunca se usa y no debe ocupar
// espacio en el Worker (el plan gratuito permite 3 MB comprimidos).
export class PGlite {
  constructor() {
    throw new Error("PGlite no está disponible en Cloudflare. Configura DATABASE_URL.");
  }
}

// drizzle-orm/pglite importa `types` al cargar el módulo.
export const types = {};
