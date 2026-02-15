# ResidentialApp MVP 🏢

Aplicación para gestión de unidades residenciales con React, Supabase y TailwindCSS.

## 🚀 Estado del Proyecto

**FASE 1 - COMPLETADA ✅**
- ✅ Arquitectura base configurada
- ✅ Sistema de autenticación implementado
- ✅ Routing y navegación funcional
- ✅ Dashboards básicos para 3 roles (Residente, Portero, Admin)

**PRÓXIMA FASE:** Implementar funcionalidades específicas de cada módulo

---

## 📋 Requisitos Previos

- Node.js 18+ instalado
- pnpm (recomendado) o npm
- Cuenta en [Supabase](https://supabase.com) (gratis)

---

## 🛠️ Configuración Inicial

### 1. Instalar Dependencias

```bash
cd prototypes
pnpm install
# o si usas npm:
npm install
```

### 2. Configurar Supabase

1. Crea una cuenta en https://supabase.com
2. Crea un nuevo proyecto
3. Ve a **Settings → API** y copia:
   - `URL` del proyecto
   - `anon/public` key

4. Edita el archivo `.env` en la carpeta `prototypes/`:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

### 3. Crear Tabla de Usuarios en Supabase

En el SQL Editor de Supabase, ejecuta:

```sql
-- Crear tabla de usuarios con roles
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('resident', 'porter', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para updated_at
CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Habilitar Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad
CREATE POLICY "Users can read own data"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data"
  ON users FOR UPDATE
  USING (auth.uid() = id);
```

### 4. Crear Usuario de Prueba

En Supabase Dashboard → **Authentication → Users**, crea un usuario manualmente.

Luego, en SQL Editor, asigna un rol:

```sql
-- Reemplaza 'email@example.com' con el email del usuario creado
INSERT INTO users (id, email, role)
SELECT id, email, 'resident'  -- Cambia a 'porter' o 'admin' si necesitas
FROM auth.users
WHERE email = 'email@example.com';
```

---

## 🏃 Ejecutar la Aplicación

### Modo Desarrollo

```bash
pnpm run dev
# o
npm run dev
```

La aplicación estará disponible en: **http://localhost:5173**

### Producción (Build)

```bash
pnpm run build
pnpm run preview
```

---

## 🧪 Testing

```bash
# Ejecutar tests
pnpm test

# Tests con UI interactiva
pnpm test:ui

# Cobertura de código
pnpm coverage
```

---

## 📂 Estructura del Proyecto

```
prototypes/
├── src/
│   ├── components/
│   │   ├── admin/          # Componentes de administrador
│   │   ├── porter/         # Componentes de portero
│   │   ├── resident/       # Componentes de residente
│   │   └── shared/         # Componentes compartidos
│   │       └── ProtectedRoute.jsx
│   ├── pages/              # Páginas principales
│   │   ├── LoginPage.jsx
│   │   ├── ResidentDashboard.jsx
│   │   ├── PorterDashboard.jsx
│   │   ├── AdminDashboard.jsx
│   │   └── NotFound.jsx
│   ├── services/           # Servicios externos
│   │   └── supabaseClient.js
│   ├── stores/             # Estado global (Zustand)
│   │   └── authStore.js
│   ├── hooks/              # Hooks personalizados
│   │   └── useAuth.js
│   ├── __tests__/          # Tests
│   ├── App.jsx             # Componente raíz con routing
│   ├── main.jsx            # Entry point
│   └── index.css           # Estilos globales
├── .env                    # Variables de entorno (crear manualmente)
├── .env.example            # Ejemplo de variables
├── package.json
├── vite.config.js
└── tailwind.config.js
```

---

## 🗺️ Rutas de la Aplicación

| Ruta        | Rol Requerido | Descripción                |
|-------------|---------------|----------------------------|
| `/`         | Cualquiera    | Redirige según auth/rol    |
| `/login`    | Público       | Página de inicio de sesión |
| `/resident` | `resident`    | Dashboard de residente     |
| `/porter`   | `porter`      | Dashboard de portero       |
| `/admin`    | `admin`       | Dashboard de administrador |
| `*`         | Cualquiera    | Página 404                 |

---

## 🔒 Sistema de Autenticación

- **Proveedor:** Supabase Auth
- **Estado Global:** Zustand con persistencia en localStorage
- **Protección de Rutas:** HOC `ProtectedRoute` con validación de roles
- **Sesión:** Se mantiene automáticamente entre recargas

---

## 🎨 Stack Tecnológico

- **Frontend:** React 18 + Vite
- **Routing:** React Router v6
- **Estilos:** TailwindCSS + Material UI
- **Estado:** Zustand
- **Backend:** Supabase (Auth + Database)
- **Testing:** Vitest + React Testing Library
- **Linting:** ESLint

---

## 📝 Próximos Pasos

Ver el archivo [`implementation_plan.md`](./implementation_plan.md) para detalles sobre las siguientes fases:

- **FASE 2:** Implementar módulos específicos (Pagos, Visitantes, Paquetería, etc.)
- **FASE 3:** Configurar tablas de base de datos y políticas RLS
- **FASE 4:** Testing completo y optimización

---

## 🐛 Problemas Comunes

### Error: "Credenciales de Supabase no configuradas"
- Verifica que el archivo `.env` existe y tiene las credenciales correctas
- Reinicia el servidor de desarrollo después de editar `.env`

### Error en login: "Tabla users no encontrada"
- Ejecuta el script SQL de la sección "Crear Tabla de Usuarios"
- Verifica que el usuario existe en Supabase Auth

### Las dependencias no se instalan
- Intenta: `pnpm install --force` o borra `node_modules` y `pnpm-lock.yaml`

---

## 👨‍💻 Desarrollado por

Fredy Acosta - Proyecto MGX

## 📄 Licencia

Privado - Todos los derechos reservados
