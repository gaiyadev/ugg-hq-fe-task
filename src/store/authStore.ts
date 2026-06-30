import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  updateUser: (user: User) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      updateUser: (user) => set({ user }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      hasPermission: (permission: string) => {
        const { user } = get();
        if (!user) return false;
        // Guard: permissions may be undefined in stale localStorage state
        if (!Array.isArray(user.permissions)) return false;
        return user.permissions.includes(permission);
      },
      hasRole: (role: string) => {
        const { user } = get();
        if (!user) return false;
        if (!Array.isArray(user.roles)) return false;
        return user.roles.some(r => r.slug === role);
      },
    }),
    {
      name: 'auth-storage', // name of the item in the storage (must be unique)
      // getStorage: () => localStorage, // (optional) by default, 'localStorage' is used
    }
  )
);
