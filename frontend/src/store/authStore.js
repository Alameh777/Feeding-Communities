import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token') || null,

  setAuth: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    set({ user, token });
  },

  updateUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },

  isAdmin: () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return user?.role === 'admin';
  },

  isRestaurant: () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return user?.role === 'restaurant';
  },

  isNgo: () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return user?.role === 'ngo';
  },
}));

export default useAuthStore;
