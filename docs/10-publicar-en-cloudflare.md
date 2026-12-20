# Publicar el sitio de prueba en Cloudflare

El sitio se publica como un **Worker** de Cloudflare (plan gratuito) con OpenNext. Mientras no haya dominio propio queda en `https://varen.<tu-subdominio>.workers.dev`, con Stripe en **modo prueba** y con `robots.txt` pidiendo a los buscadores que no lo indexen.

Cloudflare se conecta a GitHub: cada vez que se sube un cambio a la rama elegida, vuelve a compilar y publicar solo.

## Qué cambia respecto a local

| | Local | Cloudflare |
|---|---|---|
| Base de datos | PGlite en `.data/pglite` | Supabase (obligatorio `DATABASE_URL`) |
| Fotos subidas desde el admin | `.data/uploads` | Supabase Storage (obligatorios `SUPABASE_URL` y `SUPABASE_SECRET_KEY`) |
| URL del sitio | `NEXT_PUBLIC_SITE_URL` | `SITE_URL` |
| Webhook de Stripe | `stripe listen` | Endpoint creado en el panel de Stripe |

El build de Cloudflare (`npm run cf:build`) quita PGlite del paquete para no pasar el límite de 3 MB comprimidos del plan gratuito. Hoy pesa unos 2.9 MB: si en el futuro se pasa, el deploy falla con un aviso de tamaño.

## 1. Pasar tu base local a Supabase (desde tu computadora)

El sitio publicado lee de Supabase, que se quedó en la migración `0002` con los datos viejos de ejemplo. Este paso lo deja igual que tu base local (productos, textos, fotos, códigos postales). **Borra lo que haya en Supabase**, por eso pide que escribas `si`.

1. En `.env.local` agrega estas líneas (sin tocar tu `DATABASE_URL`, que sigue vacía para trabajar en local):
   ```
   SUPABASE_DATABASE_URL=postgresql://postgres.dqvmxpdzwsainzgfpowm:<contraseña>@aws-...pooler.supabase.com:6543/postgres
   SUPABASE_URL=https://dqvmxpdzwsainzgfpowm.supabase.co
   SUPABASE_SECRET_KEY=sb_secret_...
   ```
   La cadena está en Supabase, botón **Connect → Transaction pooler** (puerto 6543). La llave en **Settings → API Keys**.
2. Detén `npm run dev` y corre:
   ```bash
   npm run db:copiar-a-supabase   # aplica migraciones y copia los datos
   npm run db:subir-fotos         # sube las fotos a Supabase Storage
   ```

Puedes repetirlo cada vez que quieras que el sitio publicado vuelva a quedar igual que tu local. Ojo: también reemplaza los pedidos y cambios que se hayan hecho en el sitio publicado.

## 2. Crear el Worker conectado a GitHub

1. Entra a [dash.cloudflare.com](https://dash.cloudflare.com) y crea tu cuenta (gratis).
2. **Workers & Pages → Create → Import a repository**. Conecta tu GitHub y elige `ElJuaritos/Don-Simon`.
3. Llena así:
   - **Project name**: `varen` (igual que en `wrangler.jsonc`).
   - **Build command**: `npm run cf:build`
   - **Deploy command**: `npx wrangler deploy`
   - **Production branch**: `main`.
   Si no te pide la rama, al terminar ve a **Settings → Build → Production branch** y cámbiala; si no, Cloudflare compila `main` y falla con `Missing script: "cf:build"`. El cambio de rama no recompila solo: hace falta subir un commit a esa rama.
4. Pulsa **Deploy**. Al terminar verás la dirección `https://varen.<tu-subdominio>.workers.dev`. Todavía no va a cargar bien: faltan las variables del paso 3.

## 3. Variables y secretos

En el Worker: **Settings → Variables and Secrets → Add**. Captúralas todas como tipo **Secret**:

| Nombre | Valor |
|---|---|
| `DATABASE_URL` | La misma `SUPABASE_DATABASE_URL` del paso 1 |
| `SITE_URL` | La dirección del paso 2, sin `/` al final |
| `ADMIN_PASSWORD` | La contraseña del panel (larga y distinta a la local) |
| `SESSION_SECRET` | 64 caracteres al azar: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `STRIPE_SECRET_KEY` | La de **prueba** (`sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | La del paso 4 (`whsec_...`) |
| `SUPABASE_URL` | `https://dqvmxpdzwsainzgfpowm.supabase.co` |
| `SUPABASE_SECRET_KEY` | La llave secreta de Supabase (`sb_secret_...`) |

Las variables **Build variables** (Settings → Build) no hacen falta.

## 4. Webhook de Stripe (modo prueba)

1. En Stripe, con el interruptor de **modo de prueba** encendido: **Developers → Webhooks → Add endpoint**.
2. URL: `https://varen.<tu-subdominio>.workers.dev/api/webhooks/stripe`
3. Eventos: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
4. Copia el **Signing secret** (`whsec_...`) a `STRIPE_WEBHOOK_SECRET` del paso 3.

Al guardar las variables Cloudflare publica una versión nueva. Si no, en **Deployments** vuelve a desplegar.

## 5. Probar

- Abre la tienda, el catálogo y una ficha de producto.
- Entra a `/admin` con `ADMIN_PASSWORD` y sube una foto (debe quedar en Supabase Storage).
- Haz una compra con la tarjeta de prueba `4242 4242 4242 4242` y confirma en el admin que el pedido pasó a **pagado**.

Si algo falla:

- Abre `https://varen.<tu-subdominio>.workers.dev/api/estado`. Dice qué variables faltan o están mal (nunca muestra sus valores), si la base de Supabase responde y si ya tiene las tablas. Si la conexión falla, trae el mensaje de Postgres (por ejemplo, contraseña incorrecta o `Tenant or user not found` si la cadena no es la del *Transaction pooler*).
- Si falta una variable, el sitio muestra cuál en lugar de la tienda.
- En el Worker, **Observability → Logs** muestra los errores; haz clic en una fila para ver el mensaje completo.

## Probar el build de Cloudflare en local

```bash
cp .env.local .dev.vars   # wrangler lee .dev.vars (no se sube al repo); ahí pon DATABASE_URL = la de Supabase
npm run cf:preview        # http://localhost:8787
```
