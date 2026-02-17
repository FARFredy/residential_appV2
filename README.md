# ResidentialApp 🏢

> Plataforma integral para la gestión, seguridad y administración de conjuntos residenciales.

**ResidentialApp** moderniza la experiencia de vivir en comunidad, digitalizando procesos clave como el control de accesos, gestión de pagos, reserva de zonas comunes y comunicación entre administración y residentes.

---

## 🚀 Características Principales

### 👑 Para Administradores
*   **Gestión de Usuarios**: Control total sobre perfiles de residentes y personal de seguridad.
*   **Control de Pagos**: Seguimiento de cartera, registro de pagos y estados de cuenta por unidad.
*   **Comunicados**: Envío de notificaciones y anuncios a toda la comunidad con niveles de prioridad.
*   **Dashboards**: Visualización de métricas clave del conjunto en tiempo real.

### 👮 Para Portería / Seguridad
*   **Bitácora Digital**: Registro ágil de visitantes y domicilios.
*   **Gestión de Paquetería**: Recepción y entrega de correspondencia con firma digital.
*   **Control de Acceso**: Verificación rápida de residentes y autorización de ingresos.

### 🏠 Para Residentes
*   **Estado de Cuenta**: Acceso a historial de pagos y facturas pendientes.
*   **Reservas**: Agendamiento de zonas comunes (Salón Social, BBQ, Gym) desde el móvil.
*   **Notificaciones**: Recepción inmediata de anuncios importantes de la administración.

---

## 🛠️ Stack Tecnológico

Este proyecto ha sido construido utilizando tecnologías modernas para garantizar rendimiento, escalabilidad y una experiencia de usuario premium:

*   **Frontend**: React 18 + Vite
*   **Estilos**: TailwindCSS (Diseño Utility-First)
*   **Estado**: Zustand (Gestión de estado ligero y rápido)
*   **Backend & Auth**: Supabase (PostgreSQL, Row Level Security, Auth real-time)
*   **Routing**: React Router v6 con protección de rutas por roles

---

## 📚 Documentación

Hemos preparado guías detalladas para cada tipo de usuario y para desarrolladores:

### 📖 Manuales de Usuario
*   [**Guía para Administradores**](./docs/user_manuals/admin_guide.md): Cómo gestionar usuarios, pagos y anuncios.
*   [**Guía para Porteros**](./docs/user_manuals/porter_guide.md): Procedimientos para control de acceso y paquetería.

### 🔧 Documentación Técnica
*   [**Guía de Instalación y Base de Datos**](./docs/technical/database_setup.md): Paso a paso para configurar Supabase y arrancar el proyecto.
*   [**Detalles de Implementación**](./docs/technical/implementation_details.md): Explicación profunda de la arquitectura, decisiones de diseño y estructura del código.

---

## ⚡ Inicio Rápido (Desarrollo)

El código fuente de la aplicación se encuentra en la carpeta `prototypes/`.

### Prerrequisitos
*   Node.js 18+
*   Cuenta en Supabase (Ver guía de configuración)

### Instalación

```bash
# 1. Navegar a la carpeta del proyecto
cd prototypes

# 2. Instalar dependencias
pnpm install

# 3. Configurar variables de entorno
# Copia .env.example a .env y añade tus credenciales de Supabase

# 4. Iniciar servidor de desarrollo
pnpm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

---

## 📂 Estructura del Repositorio

```
/
├── docs/                   # Documentación centralizada
│   ├── technical/          # Guías de configuración y arquitectura
│   └── user_manuals/       # Manuales para usuarios finales
├── prototypes/             # Código fuente de la aplicación (React + Vite)
│   ├── src/                
│   │   ├── components/     # Módulos por rol (Admin, Porter, Resident)
│   │   ├── pages/          # Vistas principales
│   │   └── ...
│   └── ...
└── README.md               # Este archivo
```

---

## 📄 Licencia

Privado - Todos los derechos reservados.
Desarrollado para el Proyecto MGX.
