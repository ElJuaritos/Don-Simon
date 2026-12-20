"use client";

import { useEffect } from "react";

// Cualquier error al cargar una página (por ejemplo, si la base de datos no responde).
export default function ErrorPagina({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-niebla px-4">
      <div className="w-full max-w-lg bg-blanco p-8 text-center md:p-10">
        <p className="etiqueta text-pizarra-oscuro">Error</p>
        <h1 className="titulo-display mt-3 text-4xl">No pudimos cargar esta página</h1>
        <p className="mt-4 text-negro/70">Intenta de nuevo en un momento.</p>
        <button type="button" onClick={() => retry()} className="btn-primario mt-8">
          Reintentar
        </button>
        <p className="mt-8 text-xs text-negro/70">
          Si administras el sitio, abre <code>/api/estado</code> para ver la causa.
          {error.digest ? ` Código: ${error.digest}` : ""}
        </p>
      </div>
    </main>
  );
}
