"use client";

// Error en el layout principal. No carga los estilos del sitio, por eso va con estilos en línea.
export default function ErrorGlobal({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="es-MX">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#f2f0f0", color: "#000", margin: 0 }}>
        <main style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", padding: 32, maxWidth: 480, textAlign: "center" }}>
            <h1 style={{ fontSize: 28, margin: 0 }}>No pudimos cargar esta página</h1>
            <p style={{ color: "rgba(0,0,0,.7)" }}>Intenta de nuevo en un momento.</p>
            <button
              type="button"
              onClick={() => retry()}
              style={{ background: "#3d516b", color: "#fff", border: 0, padding: "12px 24px", cursor: "pointer" }}
            >
              Reintentar
            </button>
            <p style={{ color: "rgba(0,0,0,.7)", fontSize: 12, marginTop: 24 }}>
              Si administras el sitio, abre /api/estado para ver la causa.
              {error.digest ? ` Código: ${error.digest}` : ""}
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
