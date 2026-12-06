# Mercado Local

Catálogo multi-tienda: negocios de la localidad publican sus productos, los visitantes buscan y filtran sin tener que entrar a cada tienda por separado.

- **Frontend:** HTML + CSS + JS vanilla (carpeta `public/`)
- **Backend:** Cloudflare Pages Functions (carpeta `functions/`)
- **Base de datos:** Supabase (Postgres gratis)
- **Hosting:** Cloudflare Pages

Todo corre dentro de los planes gratuitos de Cloudflare y Supabase.

## Estructura

```
public/              → sitio (catálogo, login y panel de negocio, login y panel admin)
functions/api/       → API (Pages Functions), habla con Supabase vía su API REST (PostgREST)
schema.sql           → tablas de la base de datos (Postgres)
wrangler.toml        → configuración de Cloudflare
```

Cómo funciona el flujo:
1. Tú (admin) entras a `/admin/login.html`, creas negocios desde `/admin/panel.html` con un correo y contraseña inicial.
2. Le pasas esas credenciales al negocio. Ellos entran en `/negocio/login.html`, editan los datos de su tienda y suben sus productos desde `/negocio/panel.html`.
3. Cualquier visitante ve el catálogo completo en `/` con buscador y filtros (categoría, negocio, precio).

Las imágenes de producto/logo se cargan por URL (sube la imagen a cualquier hosting de imágenes gratuito — imgur, Cloudinary, etc. — y pega el link). No hay subida de archivos en este MVP.

El backend nunca usa el SDK de Supabase: habla directo con su API REST (PostgREST) vía `fetch`, usando la **service role key** (secreta, solo vive en el servidor). El frontend nunca ve esa clave — siempre pasa por tus propias rutas `/api/...`, que son las que validan el JWT de sesión.

## Deploy (gratis)

### 1. Crear el proyecto en Supabase
1. Crea una cuenta en [supabase.com](https://supabase.com) (gratis) y un proyecto nuevo.
2. Ve a **SQL Editor** y pega el contenido de `schema.sql`, luego ejecútalo. Esto crea las tablas `businesses` y `products`.
3. Ve a **Project Settings → API** y copia:
   - **Project URL** (algo como `https://xxxxx.supabase.co`)
   - **service_role key** (en "Project API keys" — es la clave secreta, no la `anon`/`public`)

No necesitas tocar Row Level Security (RLS): el backend siempre usa la `service_role key`, que la ignora. Nadie más tiene esa clave, así que la base queda protegida igual.

### 2. Instalar Wrangler y autenticarte con Cloudflare
```bash
npm install
npx wrangler login
```

### 3. Configurar los secretos en Cloudflare Pages
```bash
npx wrangler pages secret put SUPABASE_URL
npx wrangler pages secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler pages secret put ADMIN_EMAIL
npx wrangler pages secret put ADMIN_PASSWORD
npx wrangler pages secret put JWT_SECRET
```
- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`: los que copiaste en el paso 1.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`: con lo que vas a iniciar sesión en `/admin/login.html`.
- `JWT_SECRET`: cualquier cadena larga y aleatoria (ej. genera una con `openssl rand -hex 32`).

Si el comando pide elegir el proyecto de Pages y aún no existe, créalo primero con el paso 4 y luego repite este paso.

### 4. Deploy
```bash
npx wrangler pages deploy public
```
La primera vez te preguntará el nombre del proyecto — usa `mercado-local` (debe coincidir con `name` en `wrangler.toml`).

Listo. Tu sitio queda en `https://mercado-local.pages.dev` (o el dominio propio que conectes desde el dashboard).

## Desarrollo local
Crea un archivo `.dev.vars` en la raíz (no se sube a git) con:
```
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
ADMIN_EMAIL=admin@test.com
ADMIN_PASSWORD=admin123
JWT_SECRET=cualquier-cadena-larga
```
Y corre:
```bash
npm run dev
```

## Próximos pasos sugeridos
- Subida real de imágenes (Supabase Storage, también gratis hasta 1 GB).
- Página pública de cada negocio (`/tienda/[slug]`).
- Paginación visible en el catálogo (ya soportada en la API vía `?page=`).
