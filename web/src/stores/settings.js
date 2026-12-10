import { defineStore } from 'pinia';
import { setSoundEnabled } from '../lib/sound';

const STORAGE_KEY = 'keyflow_settings';

const defaults = {
  sound: true,
  showKeyboard: true,
  fingerHints: true,
  theme: 'system',
};

const THEMES = ['system', 'light', 'dark'];

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    const parsed = JSON.parse(raw);
    return { ...defaults, ...parsed, theme: THEMES.includes(parsed.theme) ? parsed.theme : 'system' };
  } catch {
    return { ...defaults };
  }
}

let mediaBound = false;
let mediaQuery = null;

function prefersLight() {
  return typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: light)').matches
    : false;
}

export const useSettingsStore = defineStore('settings', {
  state: () => load(),
  getters: {
    resolvedTheme(state) {
      if (state.theme === 'system') return prefersLight() ? 'light' : 'dark';
      return state.theme;
    },
  },
  actions: {
    persist() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            sound: this.sound,
            showKeyboard: this.showKeyboard,
            fingerHints: this.fingerHints,
            theme: this.theme,
          })
        );
      } catch {
        /* ignore */
      }
    },
    initSound() {
      setSoundEnabled(this.sound);
    },
    applyTheme() {
      if (typeof document === 'undefined') return;
      const resolved = this.theme === 'system' ? (prefersLight() ? 'light' : 'dark') : this.theme;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', resolved === 'light' ? '#f5f2ea' : '#0a0c11');
    },
    initTheme() {
      this.applyTheme();
      if (mediaBound || typeof window === 'undefined' || !window.matchMedia) return;
      mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
      const onChange = () => {
        if (this.theme === 'system') this.applyTheme();
      };
      if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', onChange);
      else if (mediaQuery.addListener) mediaQuery.addListener(onChange);
      mediaBound = true;
    },
    setTheme(theme) {
      if (!THEMES.includes(theme)) return;
      this.theme = theme;
      this.persist();
      this.applyTheme();
    },
    toggle(key) {
      if (!(key in defaults) || key === 'theme') return;
      this[key] = !this[key];
      if (key === 'sound') setSoundEnabled(this.sound);
      this.persist();
    },
  },
});
