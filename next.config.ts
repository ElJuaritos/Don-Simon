import type { NextConfig } from "next";

// `npm run cf:build` pone DEPLOY_TARGET=cloudflare. Ahí la base siempre es Supabase,
// así que PGlite se reemplaza por un módulo vacío para que el Worker pese menos.
const paraCloudflare = process.env.DEPLOY_TARGET === "cloudflare";

const nextConfig: NextConfig = {
  // PGlite (base de datos local) carga archivos WASM: no debe empaquetarse
  serverExternalPackages: paraCloudflare ? [] : ["@electric-sql/pglite"],
  turbopack: paraCloudflare
    ? { resolveAlias: { "@electric-sql/pglite": "./src/db/pglite-vacio.ts" } }
    : undefined,
  images: {
    // Fotos en Supabase Storage (bucket público "media"). Ver src/lib/storage.ts
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/media/**" },
    ],
  },
  experimental: {
    // Subida de fotos de producto desde el admin (máx. 8 MB por imagen)
    serverActions: { bodySizeLimit: "20mb" },
    proxyClientMaxBodySize: "20mb",
  },
};

export default nextConfig;
