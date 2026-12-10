import { defineStore } from 'pinia';
import { api, tokenStore } from '../api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: tokenStore.get(),
    ready: false,
    loading: false,
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.user && state.token),
    isAdmin: (state) => state.user?.role === 'admin',
    displayName: (state) => state.user?.username || '访客',
  },
  actions: {
    async init() {
      if (this.ready) return;
      if (!this.token) {
        this.ready = true;
        return;
      }
      try {
        const data = await api('/auth/me');
        this.user = data.user;
      } catch {
        this.token = '';
        tokenStore.clear();
        this.user = null;
      } finally {
        this.ready = true;
      }
    },
    setSession({ token, user }) {
      this.token = token;
      this.user = user;
      tokenStore.set(token);
      this.ready = true;
    },
    async login(email, password) {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      this.setSession(data);
      return data.user;
    },
    async register(payload) {
      const data = await api('/auth/register', { method: 'POST', body: payload });
      this.setSession(data);
      return data.user;
    },
    async completeLogin(token) {
      this.token = token;
      tokenStore.set(token);
      const data = await api('/auth/me');
      this.user = data.user;
      this.ready = true;
      return data.user;
    },
    async refresh() {
      if (!this.token) return;
      const data = await api('/auth/me');
      this.user = data.user;
    },
    logout() {
      this.user = null;
      this.token = '';
      tokenStore.clear();
    },
  },
});
