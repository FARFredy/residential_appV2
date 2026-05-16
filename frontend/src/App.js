import { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

import { useAuth } from "@/store/authStore";
import { api } from "@/lib/api";
import ProtectedRoute from "@/components/ProtectedRoute";
import Shell from "@/components/Shell";
import Login from "@/pages/Login";

import AdminDashboard from "@/pages/admin/AdminDashboard";
import Residentes from "@/pages/admin/Residentes";
import Cartera from "@/pages/admin/Cartera";
import Anuncios from "@/pages/admin/Anuncios";
import Reservaciones from "@/pages/admin/Reservaciones";
import Consejo from "@/pages/admin/Consejo";

import Bitacora from "@/pages/portero/Bitacora";
import Paqueteria from "@/pages/portero/Paqueteria";
import Directorio from "@/pages/portero/Directorio";

import ResidenteHome from "@/pages/residente/ResidenteHome";
import Reservas from "@/pages/residente/Reservas";
import PagosResidente from "@/pages/residente/Pagos";
import MisVisitantes from "@/pages/residente/MisVisitantes";

import Vehiculos from "@/pages/Vehiculos";
import Tickets from "@/pages/Tickets";

import {
  ChartLine, Users, Wallet, Megaphone, ClipboardText, Package, AddressBook,
  House, Calendar, CurrencyDollar, Car, ChatCircleDots, Gavel, UserPlus
} from "@phosphor-icons/react";

const ADMIN_ROLES = ["admin"];
const PORTERO_ROLES = ["portero", "admin"];
const RESIDENTE_ROLES = ["residente", "admin"];

const ADMIN_NAV = [
  { key: "dashboard", to: "/admin", end: true, label: "Dashboard", icon: ChartLine },
  { key: "residentes", to: "/admin/residentes", label: "Residentes", icon: Users },
  { key: "cartera", to: "/admin/cartera", label: "Cartera", icon: Wallet },
  { key: "anuncios", to: "/admin/anuncios", label: "Anuncios", icon: Megaphone },
  { key: "reservaciones", to: "/admin/reservaciones", label: "Reservaciones", icon: Calendar },
  { key: "vehiculos", to: "/admin/vehiculos", label: "Vehículos", icon: Car },
  { key: "tickets", to: "/admin/tickets", label: "PQRS", icon: ChatCircleDots },
  { key: "consejo", to: "/admin/consejo", label: "Consejo", icon: Gavel },
];

const PORTERO_NAV = [
  { key: "bitacora", to: "/portero", end: true, label: "Bitácora", icon: ClipboardText },
  { key: "paqueteria", to: "/portero/paqueteria", label: "Paquetería", icon: Package },
  { key: "directorio", to: "/portero/directorio", label: "Directorio", icon: AddressBook },
];

const RES_NAV = [
  { key: "home", to: "/residente", end: true, label: "Inicio", icon: House },
  { key: "reservas", to: "/residente/reservas", label: "Reservas", icon: Calendar },
  { key: "pagos", to: "/residente/pagos", label: "Mis pagos", icon: CurrencyDollar },
  { key: "vehiculos", to: "/residente/vehiculos", label: "Vehículos", icon: Car },
  { key: "visitantes", to: "/residente/visitantes", label: "Mis visitantes", icon: UserPlus },
  { key: "tickets", to: "/residente/tickets", label: "PQRS", icon: ChatCircleDots },
];

function RoleRedirect() {
  const user = useAuth(s => s.user);
  if (!user) return <Navigate to="/login" replace />;
  const r = user.role;
  return <Navigate to={r === "admin" ? "/admin" : r === "portero" ? "/portero" : "/residente"} replace />;
}

function App() {
  const { token, setSession, logout } = useAuth();
  useEffect(() => {
    if (!token) return;
    (async () => {
      try { const { data } = await api.get("/auth/me"); setSession(token, data); }
      catch { logout(); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Toaster position="top-right" richColors />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RoleRedirect />} />

          <Route element={
            <ProtectedRoute roles={ADMIN_ROLES}>
              <Shell title="Admin" nav={ADMIN_NAV} />
            </ProtectedRoute>
          }>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/residentes" element={<Residentes />} />
            <Route path="/admin/cartera" element={<Cartera />} />
            <Route path="/admin/anuncios" element={<Anuncios />} />
            <Route path="/admin/reservaciones" element={<Reservaciones />} />
            <Route path="/admin/vehiculos" element={<Vehiculos adminMode={true} />} />
            <Route path="/admin/tickets" element={<Tickets adminMode={true} />} />
            <Route path="/admin/consejo" element={<Consejo />} />
          </Route>

          <Route element={
            <ProtectedRoute roles={PORTERO_ROLES}>
              <Shell title="Portería" nav={PORTERO_NAV} />
            </ProtectedRoute>
          }>
            <Route path="/portero" element={<Bitacora />} />
            <Route path="/portero/paqueteria" element={<Paqueteria />} />
            <Route path="/portero/directorio" element={<Directorio />} />
          </Route>

          <Route element={
            <ProtectedRoute roles={RESIDENTE_ROLES}>
              <Shell title="Residente" nav={RES_NAV} />
            </ProtectedRoute>
          }>
            <Route path="/residente" element={<ResidenteHome />} />
            <Route path="/residente/reservas" element={<Reservas />} />
            <Route path="/residente/pagos" element={<PagosResidente />} />
            <Route path="/residente/vehiculos" element={<Vehiculos adminMode={false} />} />
            <Route path="/residente/visitantes" element={<MisVisitantes />} />
            <Route path="/residente/tickets" element={<Tickets adminMode={false} />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
