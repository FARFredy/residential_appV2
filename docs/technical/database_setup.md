# 🚀 Guía Rápida: Configurar Supabase y Crear Usuario de Prueba

## Problema Actual

Estás viendo **"Failed to fetch"** porque la aplicación no puede conectarse a Supabase. Necesitas:

1. ✅ Crear cuenta en Supabase
2. ✅ Configurar credenciales en `.env`
3. ✅ Crear la tabla `users`
4. ✅ Crear un usuario de prueba

---

## PASO 1: Crear Cuenta en Supabase (5 minutos)

### 1.1 Registrarse
1. Ve a: **https://supabase.com**
2. Click en **"Start your project"**
3. Regístrate con GitHub o email

### 1.2 Crear Proyecto
1. Click en **"New Project"**
2. Llena los datos:
   - **Name:** `residential-app` (o el nombre que prefieras)
   - **Database Password:** Crea una contraseña segura (¡guárdala!)
   - **Region:** Elige el más cercano a ti
3. Click en **"Create new project"**
4. ⏳ Espera 2-3 minutos mientras se crea

---

## PASO 2: Obtener Credenciales

Una vez creado el proyecto:

1. En el dashboard de Supabase, ve a **Settings** (⚙️) en el menú lateral
2. Click en **API**
3. Copia estos dos valores:

   - **URL del proyecto:** `https://xxxxx.supabase.co`
   - **anon/public key:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (es una clave larga)

---

## PASO 3: Configurar `.env`

Edita el archivo `prototypes/.env` con tus credenciales:

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **IMPORTANTE:** Reemplaza con TUS valores reales de Supabase.

Después de editarlo:
1. **Guarda el archivo**
2. **Detén el servidor** (Ctrl+C en la terminal)
3. **Reinicia:** `pnpm run dev`

---

## PASO 4: Crear la Tabla `users`

En el dashboard de Supabase:

1. Ve a **SQL Editor** en el menú lateral
2. Click en **"New query"**
3. Copia y pega este código:

```sql
-- Crear tabla de usuarios con roles
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('resident', 'porter', 'admin')),
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Política: usuarios pueden leer sus propios datos
CREATE POLICY "Users can read own data"
  ON public.users FOR SELECT
  USING (auth.uid() = id);
```

4. Click en **"Run"** (o presiona Ctrl+Enter)
5. Deberías ver: ✅ **Success. No rows returned**

---

## PASO 5: Crear Usuario de Prueba

### 5.1 Crear usuario en Authentication

1. Ve a **Authentication** → **Users** en el menú lateral
2. Click en **"Add user"** → **"Create new user"**
3. Llena los datos:
   - **Email:** `test@residente.com` (o el que prefieras)
   - **Password:** `123456789` (mínimo 6 caracteres)
   - ✅ Desmarca **"Send user an email confirmation"** (opcional)
4. Click en **"Create user"**

### 5.2 Asignar rol al usuario

1. Copia el **email** del usuario que acabas de crear
2. Ve de nuevo a **SQL Editor**
3. Ejecuta este código (reemplaza el email):

```sql
-- Asignar rol de residente al usuario
INSERT INTO public.users (id, email, role, full_name)
SELECT 
  id, 
  email, 
  'resident',  -- Cambia a 'porter' o 'admin' si quieres otro rol
  'Usuario de Prueba'
FROM auth.users
WHERE email = 'test@residente.com'  -- 👈 REEMPLAZA con tu email
ON CONFLICT (id) DO UPDATE 
  SET role = 'resident';
```

4. Click en **"Run"**
5. Deberías ver: ✅ **Success. 1 row affected**

---

## PASO 6: Probar el Login

1. Recarga la aplicación: **http://localhost:5173**
2. Inicia sesión con:
   - **Email:** `test@residente.com` (el que creaste)
   - **Password:** `123456789` (la que pusiste)
3. ✅ Deberías ver el **Dashboard de Residente**

---

## 🎯 Crear Usuarios con Otros Roles

### Usuario Portero:
```sql
-- 1. Crear en Authentication con email: porter@test.com
-- 2. Ejecutar:
INSERT INTO public.users (id, email, role, full_name)
SELECT id, email, 'porter', 'Carlos Portero'
FROM auth.users WHERE email = 'porter@test.com'
ON CONFLICT (id) DO UPDATE SET role = 'porter';
```

### Usuario Admin:
```sql
-- 1. Crear en Authentication con email: admin@test.com
-- 2. Ejecutar:
INSERT INTO public.users (id, email, role, full_name)
SELECT id, email, 'admin', 'María Admin'
FROM auth.users WHERE email = 'admin@test.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';
```

---

## ❓ Solución de Problemas

### Error: "Failed to fetch"
- ✅ Verifica que el archivo `.env` tenga las credenciales correctas
- ✅ Reinicia el servidor después de editar `.env`
- ✅ Verifica que la URL de Supabase no tenga espacios

### Error: "Invalid login credentials"
- ✅ Verifica que el usuario existe en **Authentication → Users**
- ✅ Verifica que la contraseña sea correcta
- ✅ Verifica que el usuario tenga un rol asignado en la tabla `users`

### Error: "Tabla users no existe"
- ✅ Ejecuta el script SQL del PASO 4

---

## 📌 Resumen Rápido

```bash
1. Crear proyecto en supabase.com
2. Copiar URL y ANON_KEY
3. Editar .env con las credenciales
4. Reiniciar servidor: pnpm run dev
5. Ejecutar SQL para crear tabla users
6. Crear usuario en Authentication
7. Ejecutar SQL para asignar rol
8. Login en la app
```

¡Listo! 🎉
