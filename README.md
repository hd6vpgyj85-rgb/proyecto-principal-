# Mercado Local

Catálogo multi-tienda: negocios de la localidad publican sus productos, los visitantes buscan y filtran sin tener que entrar a cada tienda por separado.

- **Frontend:** HTML + CSS + JS vanilla (carpeta `public/`)
- **Backend:** Cloudflare Pages Functions (carpeta `functions/`)
- **Base de datos:** Cloudflare D1 (SQLite gratis)
- **Hosting:** Cloudflare Pages

Todo corre dentro del plan gratuito de Cloudflare.

## Estructura

```
public/              → sitio (catálogo, login y panel de negocio, login y panel admin)
functions/api/       → API (Pages Functions)
schema.sql           → tablas de la base de datos
wrangler.toml        → configuración de Cloudflare
```

Cómo funciona el flujo:
1. Tú (admin) entras a `/admin/login.html`, creas negocios desde `/admin/panel.html` con un correo y contraseña inicial.
2. Le pasas esas credenciales al negocio. Ellos entran en `/negocio/login.html`, editan los datos de su tienda y suben sus productos desde `/negocio/panel.html`.
3. Cualquier visitante ve el catálogo completo en `/` con buscador y filtros (categoría, negocio, precio).

Las imágenes de producto/logo se cargan por URL (sube la imagen a cualquier hosting de imágenes gratuito — imgur, Cloudinary, etc. — y pega el link). No hay subida de archivos en este MVP.

## Deploy en Cloudflare (gratis)

### 1. Prerequisitos
- Cuenta en [Cloudflare](https://dash.cloudflare.com/sign-up) (gratis).
- Node.js instalado localmente.

### 2. Instalar Wrangler y autenticarte
```bash
npm install
npx wrangler login
```

### 3. Crear la base de datos D1
```bash
npx wrangler d1 create mercado-local-db
```
Copia el `database_id` que te devuelve y pégalo en `wrangler.toml`, en el campo `database_id`.

### 4. Crear las tablas
```bash
npx wrangler d1 execute mercado-local-db --remote --file=./schema.sql
```

### 5. Configurar los secretos (login de admin y JWT)
```bash
npx wrangler pages secret put ADMIN_EMAIL
npx wrangler pages secret put ADMIN_PASSWORD
npx wrangler pages secret put JWT_SECRET
```
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`: con lo que vas a iniciar sesión en `/admin/login.html`.
- `JWT_SECRET`: cualquier cadena larga y aleatoria (ej. genera una con `openssl rand -hex 32`).

Si el comando pide elegir el proyecto de Pages y aún no existe, créalo primero con el paso 6 y luego repite este paso.

### 6. Deploy
```bash
npx wrangler pages deploy public
```
La primera vez te preguntará el nombre del proyecto — usa `mercado-local` (debe coincidir con `name` en `wrangler.toml`).

### 7. Conectar la base de datos al proyecto de Pages
En el dashboard de Cloudflare → tu proyecto de Pages → **Settings → Functions → D1 database bindings** → agrega el binding `DB` apuntando a `mercado-local-db` (tanto en Production como en Preview). Vuelve a desplegar después de guardarlo:
```bash
npx wrangler pages deploy public
```

Listo. Tu sitio queda en `https://mercado-local.pages.dev` (o el dominio propio que conectes desde el dashboard).

## Desarrollo local
```bash
npm run dev
```
Esto levanta el sitio en local con la API y D1 funcionando (base de datos local de prueba).

## Próximos pasos sugeridos
- Subida real de imágenes (Cloudflare R2, también gratis hasta 10 GB).
- Página pública de cada negocio (`/tienda/[slug]`).
- Paginación visible en el catálogo (ya soportada en la API vía `?page=`).
