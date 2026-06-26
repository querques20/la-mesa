# La Mesa

Red social de temática ficcional: una red clandestina de operativos donde se
publican **contratos** (objetivos ficticios, al estilo *John Wick*), se comenta
**intel** sobre ellos y cada usuario tiene su **ficha de operativo**.

Proyecto del 2do parcial de **Clientes Web Mobile**.

## Funcionalidades

- Registro, inicio y cierre de sesión de usuarios (Supabase Auth).
- **Tablón** con los contratos de todos los operativos, en **tiempo real**.
- Crear, **editar** y **eliminar** los contratos propios.
- Imagen opcional (dossier) en cada contrato, guardada en **Supabase Storage**.
- **Comentarios (intel)** en cada contrato, en **tiempo real**.
- Ver la ficha de cualquier operativo con sus datos y sus contratos.
- Ficha propia editable: alias, lealtad, bio, contraseña y **foto de perfil**.
- **RLS** (Row Level Security) en todas las tablas y en Storage.

## Tecnologías

- **Vite** — bundler / servidor de desarrollo.
- **Vue 3** (Options API) + **Vue Router**.
- **Tailwind CSS v4**.
- **Supabase** — Postgres, Auth, Storage y Realtime.

## Cómo correrlo

### 1. Dependencias

```bash
npm install
```

### 2. Base de datos (Supabase)

El proyecto ya apunta a una instancia de Supabase (credenciales en
`src/services/supabase.js`). Si querés levantarlo contra tu propio proyecto:

1. Crear un proyecto en [supabase.com](https://supabase.com).
2. Correr el script `supabase/schema.sql` en el **SQL Editor** (crea las tablas,
   las políticas de RLS, los buckets de Storage y habilita Realtime).
3. En **Authentication**, dejar *"Allow new users to sign up"* en **ON** y
   *"Confirm email"* en **OFF**.
4. Copiar la **Project URL** y la **publishable key** a `src/services/supabase.js`.

### 3. Desarrollo

```bash
npm run dev
```

Abre en `http://localhost:5173`.

### 4. Build de producción

```bash
npm run build
npm run preview
```

## Estructura

```
src/
├─ components/   BaseH1, ContratoCard
├─ pages/        Home (tablón), Login, Register, NuevoContrato,
│                ContratoDetalle, EditarContrato, FichaOperativo,
│                MiFicha, EditarFicha, EditarFoto
├─ services/     supabase, auth, operativos, contratos, intel, storage
├─ router/       router.js
├─ main.js · style.css · App.vue
supabase/schema.sql   Tablas + RLS + Storage + Realtime
```
