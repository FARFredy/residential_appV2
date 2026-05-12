import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuth = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (token, user) => {
        if (token) localStorage.setItem("ph_token", token);
        set({ token, user });
      },
      logout: () => {
        localStorage.removeItem("ph_token");
        set({ token: null, user: null });
      },
    }),
    { name: "ph_auth" }
  )
);
