-- ============================================
-- ResidentialApp - Configuración de Base de Datos
-- Supabase SQL Setup Script
-- ============================================

-- PASO 1: Crear tabla de usuarios con roles
-- Esta tabla extiende la autenticación de Supabase con roles personalizados
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('resident', 'porter', 'admin')),
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PASO 2: Crear función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- PASO 3: Crear trigger para updated_at en users
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- PASO 4: Habilitar Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- PASO 5: Crear políticas de seguridad para la tabla users

-- Política: Los usuarios pueden leer sus propios datos
DROP POLICY IF EXISTS "Users can read own data" ON public.users;
CREATE POLICY "Users can read own data"
  ON public.users
  FOR SELECT
  USING (auth.uid() = id);

-- Política: Los usuarios pueden actualizar sus propios datos
DROP POLICY IF EXISTS "Users can update own data" ON public.users;
CREATE POLICY "Users can update own data"
  ON public.users
  FOR UPDATE
  USING (auth.uid() = id);

-- Política: Solo admins pueden leer todos los usuarios
DROP POLICY IF EXISTS "Admins can read all users" ON public.users;
CREATE POLICY "Admins can read all users"
  ON public.users
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- PASO 6: Crear índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);

-- ============================================
-- SCRIPT PARA CREAR USUARIOS DE PRUEBA
-- ============================================

-- IMPORTANTE: Primero crea los usuarios en Supabase Auth (Dashboard → Authentication → Users)
-- Luego ejecuta este script reemplazando los emails

-- Insertar usuario residente de prueba
INSERT INTO public.users (id, email, role, full_name)
SELECT 
  id, 
  email, 
  'resident',
  'Juan Pérez'
FROM auth.users
WHERE email = 'resident@test.com'
ON CONFLICT (id) DO UPDATE 
  SET role = 'resident', full_name = 'Juan Pérez';

-- Insertar usuario portero de prueba
INSERT INTO public.users (id, email, role, full_name)
SELECT 
  id, 
  email, 
  'porter',
  'Carlos Gómez'
FROM auth.users
WHERE email = 'porter@test.com'
ON CONFLICT (id) DO UPDATE 
  SET role = 'porter', full_name = 'Carlos Gómez';

-- Insertar usuario admin de prueba
INSERT INTO public.users (id, email, role, full_name)
SELECT 
  id, 
  email, 
  'admin',
  'María López'
FROM auth.users
WHERE email = 'admin@test.com'
ON CONFLICT (id) DO UPDATE 
  SET role = 'admin', full_name = 'María López';

-- ============================================
-- VERIFICACIÓN
-- ============================================

-- Verificar que las tablas se crearon correctamente
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name = 'users';

-- Verificar políticas RLS
SELECT tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename = 'users';

-- Ver todos los usuarios con roles
SELECT id, email, role, full_name, created_at 
FROM public.users
ORDER BY created_at DESC;
