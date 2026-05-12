import { Navigate } from "react-router-dom";
import { useAuth } from "@/store/authStore";

export default function ProtectedRoute({ children, roles }) {
  const { user, token } = useAuth();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    const fallback =
      user.role === "admin" ? "/admin" : user.role === "portero" ? "/portero" : "/residente";
    return <Navigate to={fallback} replace />;
  }
  return children;
}
