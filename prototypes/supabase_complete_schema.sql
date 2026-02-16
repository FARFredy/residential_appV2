-- ============================================
-- ResidentialApp - FASE 2: Schema Completo
-- Base de Datos Completa para MVP
-- ============================================

-- IMPORTANTE: Ejecutar este script en Supabase SQL Editor
-- Este script crea todas las tablas necesarias para el MVP

-- ============================================
-- RESET: Eliminar tablas si existen (para evitar errores)
-- ============================================

DROP TABLE IF EXISTS public.area_reservations CASCADE;
DROP TABLE IF EXISTS public.areas CASCADE;
DROP TABLE IF EXISTS public.announcements CASCADE;
DROP TABLE IF EXISTS public.packages CASCADE;
DROP TABLE IF EXISTS public.visitors CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.units CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP TABLE IF EXISTS public.buildings CASCADE;

-- ============================================
-- TABLA 1: USERS (extiende auth.users)
-- ============================================

CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  role VARCHAR(50) NOT NULL CHECK (role IN ('resident', 'porter', 'admin')),
  building_id UUID, -- Se llenará después de crear tabla buildings
  unit_id UUID,     -- Relación directa con el apartamento (para residentes)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para users
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_users_building_id ON public.users(building_id);

-- ============================================
-- TABLA 2: BUILDINGS (edificios/propiedades)
-- ============================================

CREATE TABLE public.buildings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(100),
  admin_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índice para buildings
CREATE INDEX idx_buildings_admin_id ON public.buildings(admin_id);

-- Agregar foreign key de users a buildings
ALTER TABLE public.users 
ADD CONSTRAINT fk_users_building 
FOREIGN KEY (building_id) REFERENCES public.buildings(id) ON DELETE SET NULL;

-- ============================================
-- TABLA 3: UNITS (apartamentos/unidades)
-- ============================================

CREATE TABLE public.units (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  building_id UUID NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  number VARCHAR(50) NOT NULL,
  tower VARCHAR(50),
  floor INTEGER,
  owner_name VARCHAR(255),
  owner_email VARCHAR(255),
  owner_phone VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_unit_per_building UNIQUE(building_id, number, tower)
);

-- Índices para units
CREATE INDEX idx_units_building_id ON public.units(building_id);
CREATE INDEX idx_units_number ON public.units(number);

-- Agregar foreign key de users a units
ALTER TABLE public.users 
ADD CONSTRAINT fk_users_unit 
FOREIGN KEY (unit_id) REFERENCES public.units(id) ON DELETE SET NULL;

-- ============================================
-- TABLA 4: PAYMENTS (pagos de residentes)
-- ============================================

CREATE TABLE public.payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),
  payment_type VARCHAR(100) DEFAULT 'maintenance' CHECK (payment_type IN ('maintenance', 'utilities', 'penalty', 'other')),
  due_date DATE NOT NULL,
  paid_date DATE,
  payment_method VARCHAR(50),
  reference_number VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para payments
CREATE INDEX idx_payments_unit_id ON public.payments(unit_id);
CREATE INDEX idx_payments_status ON public.payments(status);
CREATE INDEX idx_payments_due_date ON public.payments(due_date);

-- ============================================
-- TABLA 5: VISITORS (visitantes)
-- ============================================

CREATE TABLE public.visitors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  visitor_name VARCHAR(255) NOT NULL,
  visitor_id_number VARCHAR(50),
  visitor_phone VARCHAR(50),
  visit_date DATE NOT NULL,
  visit_time TIME,
  entry_time TIMESTAMP WITH TIME ZONE,
  exit_time TIMESTAMP WITH TIME ZONE,
  purpose TEXT,
  porter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  notes TEXT,
  status VARCHAR(50) DEFAULT 'expected' CHECK (status IN ('expected', 'entered', 'exited', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para visitors
CREATE INDEX idx_visitors_unit_id ON public.visitors(unit_id);
CREATE INDEX idx_visitors_visit_date ON public.visitors(visit_date);
CREATE INDEX idx_visitors_porter_id ON public.visitors(porter_id);

-- ============================================
-- TABLA 6: PACKAGES (paquetería)
-- ============================================

CREATE TABLE public.packages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  package_description TEXT NOT NULL,
  courier VARCHAR(100),
  tracking_number VARCHAR(100),
  weight VARCHAR(100),
  size VARCHAR(50) CHECK (size IN ('small', 'medium', 'large', 'extra large')),
  received_date DATE NOT NULL,
  received_time TIME,
  delivered_date DATE,
  delivered_time TIME,
  porter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  recipient_name VARCHAR(255),
  recipient_signature TEXT,
  notes TEXT,
  status VARCHAR(50) DEFAULT 'received' CHECK (status IN ('received', 'delivered', 'pending', 'returned')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para packages
CREATE INDEX idx_packages_unit_id ON public.packages(unit_id);
CREATE INDEX idx_packages_status ON public.packages(status);
CREATE INDEX idx_packages_received_date ON public.packages(received_date);

-- ============================================
-- TABLA 7: ANNOUNCEMENTS (comunicados)
-- ============================================

CREATE TABLE public.announcements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  building_id UUID NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  admin_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  priority VARCHAR(50) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para announcements
CREATE INDEX idx_announcements_building_id ON public.announcements(building_id);
CREATE INDEX idx_announcements_admin_id ON public.announcements(admin_id);
CREATE INDEX idx_announcements_published_at ON public.announcements(published_at);

-- ============================================
-- TABLA 8: AREAS (áreas comunes)
-- ============================================

CREATE TABLE public.areas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  building_id UUID NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  capacity INTEGER DEFAULT 10,
  hourly_rate DECIMAL(10, 2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_area_name_per_building UNIQUE(building_id, name)
);

-- Índices para areas
CREATE INDEX idx_areas_building_id ON public.areas(building_id);
CREATE INDEX idx_areas_is_active ON public.areas(is_active);

-- ============================================
-- TABLA 9: AREA_RESERVATIONS (reservas)
-- ============================================

CREATE TABLE public.area_reservations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  area_id UUID NOT NULL REFERENCES public.areas(id) ON DELETE CASCADE,
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  reservation_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  resident_name VARCHAR(255) NOT NULL,
  resident_phone VARCHAR(50),
  number_of_guests INTEGER DEFAULT 1,
  status VARCHAR(50) DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_area_reservation UNIQUE(area_id, reservation_date, start_time)
);

-- Índices para area_reservations
CREATE INDEX idx_area_reservations_area_id ON public.area_reservations(area_id);
CREATE INDEX idx_area_reservations_unit_id ON public.area_reservations(unit_id);
CREATE INDEX idx_area_reservations_date ON public.area_reservations(reservation_date);

-- ============================================
-- TRIGGERS: Updated_at automático
-- ============================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Aplicar trigger a todas las tablas con updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_buildings_updated_at BEFORE UPDATE ON public.buildings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_units_updated_at BEFORE UPDATE ON public.units
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Helper para evitar recusión infinita
CREATE OR REPLACE FUNCTION public.get_auth_user_building_id()
RETURNS UUID AS $$
  SELECT building_id FROM public.users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- Habilitar RLS en todas las tablas
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.area_reservations ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLÍTICAS: USERS
-- ============================================

CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Allow insert for new users" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can read all users in building" ON public.users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.buildings 
      WHERE buildings.id = users.building_id 
      AND buildings.admin_id = auth.uid()
    )
  );

-- ============================================
-- POLÍTICAS: BUILDINGS
-- ============================================

CREATE POLICY "Admins can read their buildings" ON public.buildings
  FOR SELECT USING (admin_id = auth.uid());

CREATE POLICY "Admins can update their buildings" ON public.buildings
  FOR UPDATE USING (admin_id = auth.uid());

CREATE POLICY "Admins can insert buildings" ON public.buildings
  FOR INSERT WITH CHECK (admin_id = auth.uid());

CREATE POLICY "Users can read their building" ON public.buildings
  FOR SELECT USING (
    id = public.get_auth_user_building_id()
  );

-- ============================================
-- POLÍTICAS: UNITS
-- ============================================

CREATE POLICY "Users can read units in their building" ON public.units
  FOR SELECT USING (
    building_id = public.get_auth_user_building_id()
  );

CREATE POLICY "Admins can manage units in their building" ON public.units
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.buildings 
      WHERE buildings.id = units.building_id 
      AND buildings.admin_id = auth.uid()
    )
  );

-- ============================================
-- POLÍTICAS: PAYMENTS
-- ============================================

CREATE POLICY "Residents can read their unit payments" ON public.payments
  FOR SELECT USING (
    unit_id = (SELECT unit_id FROM public.users WHERE id = auth.uid())
  );

CREATE POLICY "Admins can manage all payments in building" ON public.payments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.buildings, public.units 
      WHERE buildings.id = units.building_id 
      AND units.id = payments.unit_id
      AND buildings.admin_id = auth.uid()
    )
  );

-- ============================================
-- POLÍTICAS: VISITORS
-- ============================================

CREATE POLICY "Porters can read visitors" ON public.visitors
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.units, public.users
      WHERE units.id = visitors.unit_id
      AND users.building_id = units.building_id
      AND users.id = auth.uid()
      AND users.role IN ('porter', 'admin')
    )
  );

CREATE POLICY "Porters can manage visitors" ON public.visitors
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid()
      AND users.role IN ('porter', 'admin')
    )
  );

CREATE POLICY "Residents can read their unit visitors" ON public.visitors
  FOR SELECT USING (
    unit_id = (SELECT unit_id FROM public.users WHERE id = auth.uid())
  );

-- ============================================
-- POLÍTICAS: PACKAGES
-- ============================================

CREATE POLICY "Porters and residents can read packages" ON public.packages
  FOR SELECT USING (
    (SELECT role FROM public.users WHERE id = auth.uid()) = 'porter' OR
    unit_id = (SELECT unit_id FROM public.users WHERE id = auth.uid())
  );

CREATE POLICY "Porters can manage packages" ON public.packages
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid()
      AND users.role IN ('porter', 'admin')
    )
  );

-- ============================================
-- POLÍTICAS: ANNOUNCEMENTS
-- ============================================

CREATE POLICY "Users can read announcements in their building" ON public.announcements
  FOR SELECT USING (
    building_id = public.get_auth_user_building_id()
    AND is_active = true
  );

CREATE POLICY "Admins can manage their announcements" ON public.announcements
  FOR ALL USING (admin_id = auth.uid());

-- ============================================
-- POLÍTICAS: AREAS
-- ============================================

CREATE POLICY "Users can read areas in their building" ON public.areas
  FOR SELECT USING (
    building_id = public.get_auth_user_building_id()
    AND is_active = true
  );

CREATE POLICY "Admins can manage areas in their building" ON public.areas
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.buildings 
      WHERE id = areas.building_id 
      AND admin_id = auth.uid()
    )
  );

-- ============================================
-- POLÍTICAS: AREA_RESERVATIONS
-- ============================================

CREATE POLICY "Residents can read their own reservations" ON public.area_reservations
  FOR SELECT USING (
    unit_id = (SELECT unit_id FROM public.users WHERE id = auth.uid())
  );

CREATE POLICY "Residents can read all reservations in building for availability" ON public.area_reservations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.areas
      WHERE areas.id = area_reservations.area_id
      AND areas.building_id = public.get_auth_user_building_id()
    )
  );

CREATE POLICY "Admins can manage all reservations" ON public.area_reservations
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.areas, public.buildings
      WHERE areas.id = area_reservations.area_id
      AND buildings.id = areas.building_id
      AND buildings.admin_id = auth.uid()
    )
  );

-- ============================================
-- VERIFICACIÓN
-- ============================================

-- Ver todas las tablas creadas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- ✅ Deberías ver:
-- announcements
-- area_reservations
-- areas
-- buildings
-- packages
-- payments
-- units
-- users
-- ============================================
-- TRIGGERS: Sync Auth Users
-- ============================================

-- Función para manejar nuevos usuarios
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'resident')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger para ejecutar la función cada vez que se crea un usuario
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
