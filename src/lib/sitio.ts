// SITE_URL se lee al correr (así se configura en Cloudflare sin volver a compilar).
// NEXT_PUBLIC_SITE_URL queda como respaldo para el .env.local de siempre.
export function urlDelSitio() {
  return (process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
