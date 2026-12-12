# 07 · Roadmap

Las fechas se definen cuando estén resueltas las [decisiones pendientes](08-decisiones-pendientes.md). El contenido (fotos y textos) puede producirse en paralelo desde la fase 0.

## Fase 0 · Definición ← *estamos aquí*
- [x] Brand board (paleta, tipografía, logo, dirección fotográfica)
- [x] Documentación inicial del proyecto
- [x] Plataforma: todo a la medida
- [x] Pasarela de pago: Stripe
- [x] Plática inicial con el dueño (Notion, 2026-09-26)
- [x] Nombre en textos: "Don Simon", sin acento
- [x] Dominio: `donsimonshoes.com`
- [ ] Confirmar el registro de "Don Simon" en el IMPI (clase 25)
- [ ] Correo de la marca en el dominio (p. ej. `hola@donsimonshoes.com`)
- [ ] Logo en vectores (SVG) y licencia web de The Seasons
- [ ] Inventario de productos del lanzamiento (modelos, colores, tallas, precios)

> **Acordado en la plática:** entregar pronto un **esqueleto funcional** (sitio + admin) para que el dueño y su pareja lo revisen. Por eso las fases 1 a 3 se trabajan de forma iterativa: primero una versión básica con la marca aplicada y después se pule con su retroalimentación.

## ✅ Esqueleto funcional (2026-09-26)
- [x] Next.js 16 + TypeScript + Tailwind con los tokens de marca
- [x] Base de datos (Drizzle + PGlite en local), migraciones y 6 productos de ejemplo
- [x] Tienda: portada, colección con filtros, producto con color y talla, guía de tallas, carrito, checkout, búsqueda
- [x] Nuestra historia, ayuda, legales (borradores), contacto, newsletter
- [x] Stripe Checkout + webhook (listo para las llaves de prueba) y modo demo sin llaves
- [x] Inventario con apartado y liberación de pares
- [x] Admin: login, tablero, productos (datos, tallas, inventario, fotos), pedidos (estados, guía), categorías, mensajes
- [x] Primera retroalimentación del dueño: PDF de estilo visual con referencias

## ✅ MVP funcional en local (2026-09-26)
- [x] Rediseño editorial: base neutra (hueso, arena, piedra), cuadros de imagen y texto, header con Hombre / Mujer / Colección / La casa, footer claro
- [x] Portada y Nuestra historia editables desde el admin (fotos, textos y botones de cada cuadro)
- [x] Hombre / Mujer: campo por modelo, filtro en la colección y 2 modelos de mujer de ejemplo
- [x] Página Nuestras hormas y su admin; fotos de categorías editables
- [x] Checkout más robusto: libera stock si Stripe falla, cierra la sesión al cancelar, avisa de pagos tardíos, guarda el método de pago real y bloquea el modo demo en producción
- [x] Revisión de diseño y espacio (2026-09-29): secciones más compactas (la portada pasó de 8.3 a 7.2 pantallas), bloques editoriales 5:4, foto fija en la ficha de producto, sugerencias por público, filtros automáticos (en celular, detrás de un botón), carrito lateral al agregar, Hombre / Mujer lado a lado en celular y barra de anuncio clara
- [ ] Revisión del dueño con sus fotos reales → lista de cambios
- [x] Probar un pago completo con las llaves de prueba de Stripe (2026-11-18: pedido DS-10100 cobrado en la cuenta de prueba de Varen y marcado como pagado por el webhook)

## Fase 1 · Diseño
- [ ] Sistema de diseño: tokens, tipografía, botones, formularios, tarjetas
- [ ] Wireframes móvil y desktop: portada, colección, producto, carrito, checkout
- [ ] Wireframes del admin: productos, pedidos
- [ ] Diseño visual en alta fidelidad de las páginas clave

## Fase 2 · Base técnica
- [ ] Inicializar Next.js + TypeScript + Tailwind con los tokens de marca
- [x] Proyecto Supabase y esquema de base de datos con migraciones, RLS y datos de ejemplo (2026-09-30)
- [ ] Datos de prueba (seed) con 3–4 productos
- [x] Despliegue en Cloudflare Workers (OpenNext): sitio de prueba en workers.dev ([10](10-publicar-en-cloudflare.md))
- [ ] Layout global: header, footer, barra de anuncios, fuentes

## Fase 3 · Catálogo + admin de productos
- [ ] Login del admin
- [ ] Admin: CRUD de productos, variantes, fotos e inventario
- [ ] Portada, colección con filtros y detalle de producto
- [ ] Guía de tallas

## Fase 4 · Compra
- [ ] Carrito (drawer + página)
- [ ] Checkout: datos de contacto y envío, cálculo de envío
- [ ] Integración con Stripe Checkout (modo prueba) + webhook
- [ ] Apartado y descuento de inventario; cancelación de pagos vencidos
- [ ] Correos transaccionales
- [ ] Admin: gestión de pedidos, envíos y reembolsos

## Fase 5 · Contenido y marketing
- [ ] Nuestra historia, ayuda, legales (editables desde el admin)
- [ ] Newsletter, WhatsApp, analítica, SEO (metadatos, sitemap, datos estructurados)

## Fase 6 · Pre-lanzamiento
- [ ] Carga del catálogo real y fotografía final
- [ ] QA: dispositivos, navegadores, accesibilidad, rendimiento
- [ ] Pruebas e2e del flujo de compra
- [ ] Revisión de seguridad (admin, webhooks, validaciones)
- [ ] Supabase y pasarela en modo producción; respaldos
- [ ] Compra real de prueba y reembolso

## Fase 7 · Lanzamiento y después
- [ ] Dominio en producción
- [ ] Monitoreo de errores y conversión
- [ ] Funcionalidades P1: cuentas de cliente, búsqueda, cupones, carritos abandonados, MSI, tablero
