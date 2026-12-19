import { create } from 'zustand';
import { Role } from '@codecraft/shared';

interface User {
  id: string;
  email: string;
  role: Role;
}

interface UserState {
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: () => boolean;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  setUser: (user) => set({ user }),
  isAuthenticated: () => !!get().user,
}));
