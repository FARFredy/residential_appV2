import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/store/authStore";
import { api, errMsg } from "@/lib/api";
import { Buildings, Lock, Envelope } from "@phosphor-icons/react";
import { toast } from "sonner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const setSession = useAuth((s) => s.setSession);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      setSession(data.token, data.user);
      toast.success(`Bienvenido, ${data.user.name}`);
      const r = data.user.role;
      navigate(r === "admin" ? "/admin" : r === "portero" ? "/portero" : "/residente", { replace: true });
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (role) => {
    if (role === "admin") { setEmail("admin@conjunto.com"); setPassword("admin123"); }
    if (role === "portero") { setEmail("portero@conjunto.com"); setPassword("portero123"); }
    if (role === "residente") { setEmail("residente@conjunto.com"); setPassword("residente123"); }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Visual */}
      <div className="hidden md:block relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1760963719297-80035f69b559?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1NzZ8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjByZXNpZGVudGlhbCUyMGFwYXJ0bWVudCUyMGJ1aWxkaW5nJTIwYXJjaGl0ZWN0dXJlfGVufDB8fHx8MTc3ODYyMzc5N3ww&ixlib=rb-4.1.0&q=85"
          alt="Edificio residencial"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(42,75,60,0.55), rgba(26,36,33,0.85))" }} />
        <div className="absolute inset-0 p-12 flex flex-col justify-between text-white">
          <div className="flex items-center gap-2">
            <Buildings size={28} weight="duotone" />
            <span className="text-xs uppercase tracking-[0.3em]">Propiedad Horizontal</span>
          </div>
          <div>
            <h1 className="text-5xl font-bold leading-tight" style={{ fontFamily: "'Cabinet Grotesk'" }}>
              Tu conjunto, <br /> en una sola plataforma.
            </h1>
            <p className="mt-4 text-white/80 max-w-md">
              Administra cartera, registra visitantes, gestiona paquetería y reserva zonas comunes — todo desde un único portal moderno.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 md:hidden flex items-center gap-2">
            <Buildings size={26} weight="duotone" color="#2A4B3C" />
            <span className="font-bold text-lg" style={{ fontFamily: "'Cabinet Grotesk'" }}>
              Propiedad Horizontal
            </span>
          </div>

          <div className="text-xs uppercase tracking-[0.22em] mb-2" style={{ color: "var(--text-soft)" }}>
            Acceso al portal
          </div>
          <h2 className="text-3xl font-bold mb-1" style={{ fontFamily: "'Cabinet Grotesk'" }}>
            Iniciar sesión
          </h2>
          <p className="text-sm mb-8" style={{ color: "var(--text-soft)" }}>
            Ingresa con tus credenciales para continuar.
          </p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="ph-label">Correo electrónico</label>
              <div className="relative">
                <Envelope size={18} className="absolute left-3 top-1/2 -translate-y-1/2" color="#5C6B64" />
                <input
                  data-testid="login-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="ph-input pl-10"
                  placeholder="usuario@conjunto.com"
                />
              </div>
            </div>
            <div>
              <label className="ph-label">Contraseña</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2" color="#5C6B64" />
                <input
                  data-testid="login-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="ph-input pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              data-testid="login-submit-btn"
              className="ph-btn-primary w-full disabled:opacity-60"
            >
              {loading ? "Ingresando..." : "Ingresar"}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t" style={{ borderColor: "var(--ph-border)" }}>
            <div className="text-xs uppercase tracking-[0.18em] mb-3" style={{ color: "var(--text-soft)" }}>
              Acceso rápido (demo)
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => quickFill("admin")} data-testid="quick-admin" className="ph-btn-ghost border text-sm" style={{borderColor:"var(--ph-border)"}}>Admin</button>
              <button onClick={() => quickFill("portero")} data-testid="quick-portero" className="ph-btn-ghost border text-sm" style={{borderColor:"var(--ph-border)"}}>Portero</button>
              <button onClick={() => quickFill("residente")} data-testid="quick-residente" className="ph-btn-ghost border text-sm" style={{borderColor:"var(--ph-border)"}}>Residente</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
