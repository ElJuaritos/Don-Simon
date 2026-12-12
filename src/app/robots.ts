import type { MetadataRoute } from "next";
import { marca } from "@/config/marca";

// Mientras no haya dominio propio, el sitio es de prueba (p. ej. en workers.dev):
// se pide a Google y demás buscadores que no lo indexen.
// TODO(SEO): al elegir dominio, permitir el rastreo y agregar el sitemap.
export default function robots(): MetadataRoute.Robots {
  if (!marca.dominio) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/carrito", "/checkout"] } };
}
