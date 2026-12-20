// Se muestra en lugar del sitio cuando en Cloudflare falta alguna variable.
// Solo enseña nombres de variables, nunca valores.
export function ConfigFaltante({ variables }: { variables: string[] }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-niebla px-4">
      <div className="w-full max-w-lg bg-blanco p-8 md:p-10">
        <p className="etiqueta text-pizarra-oscuro">Sitio sin configurar</p>
        <h1 className="titulo-display mt-3 text-4xl">Faltan datos para abrir la tienda</h1>
        <p className="mt-4 text-negro/70">
          En Cloudflare, en el Worker, ve a <strong>Settings → Variables and Secrets</strong> y agrega como tipo{" "}
          <strong>Secret</strong> las que faltan o están mal:
        </p>
        <ul className="mt-4 space-y-1 font-mono text-sm">
          {variables.map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-negro/70">
          Al guardarlas Cloudflare publica de nuevo. El detalle está en <code>/api/estado</code> y la guía en{" "}
          <code>docs/10-publicar-en-cloudflare.md</code>.
        </p>
      </div>
    </main>
  );
}
