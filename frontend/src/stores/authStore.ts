import {create} from 'zustand';

interface AuthState {
  token: string | null;
  user: { email: string } | null;
  login: (token: string, user?: { email: string }) => void;
  logout: () => void;
  rehydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  login: (token, user) => {
    localStorage.setItem('token', token);
    if (user) localStorage.setItem('user', JSON.stringify(user));
    set({ token, user: user || null });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: null, user: null });
  },
  rehydrate: () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    set({
      token: token || null,
      user: userStr ? JSON.parse(userStr) : null,
    });
  },
}));
