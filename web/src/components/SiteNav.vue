<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useSettingsStore } from '../stores/settings';
import { toast } from '../lib/toast';
import AppIcon from './AppIcon.vue';

const auth = useAuthStore();
const settings = useSettingsStore();
const router = useRouter();

const menuOpen = ref(false);
const themeOpen = ref(false);
const mobileOpen = ref(false);
const userRef = ref(null);
const themeRef = ref(null);

const themeOptions = [
  { value: 'system', label: '跟随系统', icon: 'monitor' },
  { value: 'light', label: '浅色', icon: 'sun' },
  { value: 'dark', label: '深色', icon: 'moon' },
];

const themeIcon = computed(() => {
  if (settings.theme === 'light') return 'sun';
  if (settings.theme === 'dark') return 'moon';
  return 'monitor';
});

const themeLabel = computed(
  () => themeOptions.find((item) => item.value === settings.theme)?.label || '跟随系统'
);

function toggleSound() {
  settings.toggle('sound');
  toast(settings.sound ? '打字音效已开启' : '打字音效已关闭', 'info', 1800);
}

function chooseTheme(value, label) {
  settings.setTheme(value);
  themeOpen.value = false;
  mobileOpen.value = false;
  toast(`外观已切换为「${label}」`, 'info', 1600);
}

function toggleThemeMenu() {
  themeOpen.value = !themeOpen.value;
  menuOpen.value = false;
}

function toggleUserMenu() {
  menuOpen.value = !menuOpen.value;
  themeOpen.value = false;
}

function logout() {
  auth.logout();
  menuOpen.value = false;
  mobileOpen.value = false;
  toast('已退出登录', 'info');
  router.push('/');
}

function onDocumentClick(event) {
  if (menuOpen.value && userRef.value && !userRef.value.contains(event.target)) {
    menuOpen.value = false;
  }
  if (themeOpen.value && themeRef.value && !themeRef.value.contains(event.target)) {
    themeOpen.value = false;
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick));
onUnmounted(() => document.removeEventListener('click', onDocumentClick));
</script>

<template>
  <header class="nav">
    <div class="container nav-inner">
      <router-link class="brand" to="/" aria-label="KeyFlow 首页">
        <img class="logo" :src="'/logo.svg'" alt="" width="34" height="34" draggable="false" />
        <span class="brand-text">
          <span class="brand-name">KeyFlow</span>
          <span class="brand-cn">键流</span>
        </span>
      </router-link>

      <nav class="links" aria-label="主导航">
        <router-link to="/practice">练习</router-link>
        <router-link to="/leaderboard">排行榜</router-link>
        <router-link to="/plans">练习计划</router-link>
        <router-link to="/custom">自定义</router-link>
        <router-link v-if="auth.isAdmin" to="/admin">管理后台</router-link>
      </nav>

      <div class="actions">
        <div ref="themeRef" class="theme-wrap">
          <button
            class="btn-icon theme-btn"
            type="button"
            :title="`外观：${themeLabel}`"
            :aria-label="`外观：${themeLabel}`"
            @click.stop="toggleThemeMenu"
          >
            <AppIcon :name="themeIcon" :size="18" />
          </button>
          <transition name="dropdown">
            <div v-if="themeOpen" class="theme-menu">
              <p class="theme-title">外观主题</p>
              <button
                v-for="option in themeOptions"
                :key="option.value"
                class="theme-item"
                :class="{ 'is-active': settings.theme === option.value }"
                type="button"
                @click="chooseTheme(option.value, option.label)"
              >
                <AppIcon :name="option.icon" :size="15" />
                <span>{{ option.label }}</span>
                <AppIcon v-if="settings.theme === option.value" name="check" :size="14" class="theme-check" />
              </button>
            </div>
          </transition>
        </div>

        <button
          class="btn-icon sound-btn"
          type="button"
          :title="settings.sound ? '关闭音效' : '开启音效'"
          :aria-label="settings.sound ? '关闭音效' : '开启音效'"
          @click="toggleSound"
        >
          <AppIcon :name="settings.sound ? 'volume' : 'volume-off'" :size="18" />
        </button>

        <template v-if="auth.isLoggedIn">
          <div ref="userRef" class="user-wrap">
            <button class="user-btn" type="button" @click.stop="toggleUserMenu">
              <img v-if="auth.user.avatarUrl" class="avatar" :src="auth.user.avatarUrl" alt="" />
              <span v-else class="avatar avatar-fallback">{{ auth.displayName.slice(0, 1) }}</span>
              <span class="uname">{{ auth.displayName }}</span>
              <AppIcon name="chevron-down" :size="14" class="chev" />
            </button>
            <transition name="dropdown">
              <div v-if="menuOpen" class="menu">
                <div class="menu-head">
                  <span class="menu-name">{{ auth.displayName }}</span>
                  <span class="menu-email">{{ auth.user.email }}</span>
                </div>
                <router-link to="/profile" class="menu-item" @click="menuOpen = false">
                  <AppIcon name="user" :size="16" />个人中心
                </router-link>
                <router-link to="/plans" class="menu-item" @click="menuOpen = false">
                  <AppIcon name="calendar" :size="16" />练习计划
                </router-link>
                <router-link v-if="auth.isAdmin" to="/admin" class="menu-item" @click="menuOpen = false">
                  <AppIcon name="shield" :size="16" />管理后台
                </router-link>
                <button class="menu-item danger" type="button" @click="logout">
                  <AppIcon name="logout" :size="16" />退出登录
                </button>
              </div>
            </transition>
          </div>
        </template>
        <template v-else>
          <router-link class="login-link" to="/login">登录</router-link>
          <router-link class="btn btn-primary btn-sm reg-btn" to="/register">免费注册</router-link>
        </template>

        <button class="btn-icon menu-toggle" type="button" aria-label="菜单" @click="mobileOpen = !mobileOpen">
          <AppIcon :name="mobileOpen ? 'close' : 'menu'" :size="20" />
        </button>
      </div>
    </div>

    <transition name="dropdown">
      <div v-if="mobileOpen" class="mobile-panel">
        <router-link to="/practice" @click="mobileOpen = false">练习体系</router-link>
        <router-link to="/leaderboard" @click="mobileOpen = false">排行榜</router-link>
        <router-link to="/plans" @click="mobileOpen = false">练习计划</router-link>
        <router-link to="/custom" @click="mobileOpen = false">自定义文章</router-link>
        <router-link v-if="auth.isAdmin" to="/admin" @click="mobileOpen = false">管理后台</router-link>
        <div class="mobile-divider"></div>
        <div class="mobile-theme">
          <span class="mobile-theme-label">外观主题</span>
          <div class="mobile-theme-options">
            <button
              v-for="option in themeOptions"
              :key="option.value"
              type="button"
              :class="{ 'is-active': settings.theme === option.value }"
              @click="chooseTheme(option.value, option.label)"
            >
              <AppIcon :name="option.icon" :size="14" />
              {{ option.label }}
            </button>
          </div>
        </div>
        <div class="mobile-divider"></div>
        <template v-if="auth.isLoggedIn">
          <router-link to="/profile" @click="mobileOpen = false">个人中心</router-link>
          <button class="mobile-logout" type="button" @click="logout">退出登录</button>
        </template>
        <template v-else>
          <router-link to="/login" @click="mobileOpen = false">登录</router-link>
          <router-link to="/register" class="mobile-cta" @click="mobileOpen = false">免费注册</router-link>
        </template>
      </div>
    </transition>
  </header>
</template>

<style scoped>
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 60;
  height: var(--nav-height);
  background: var(--nav-bg);
  backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--line);
}

.nav-inner {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 32px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  flex: none;
}

.logo {
  width: 34px;
  height: 34px;
  flex: none;
  display: block;
  filter: drop-shadow(0 6px 16px rgba(240, 179, 90, 0.35));
}

.brand-text {
  display: flex;
  align-items: baseline;
  gap: 7px;
}

.brand-name {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.brand-cn {
  font-size: 11px;
  color: var(--faint);
  letter-spacing: 0.18em;
}

.links {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  justify-content: center;
}

.links a {
  position: relative;
  padding: 8px 14px;
  font-size: 13.5px;
  color: var(--muted);
  border-radius: 999px;
  transition: color 0.2s var(--ease), background 0.2s var(--ease);
}

.links a:hover {
  color: var(--text);
  background: var(--hover-bg);
}

.links a.router-link-active {
  color: var(--text);
}

.links a.router-link-active::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 2px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--accent);
  transform: translateX(-50%);
}

.actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}

.sound-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
}

.theme-wrap {
  position: relative;
}

.theme-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
}

.theme-menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 176px;
  padding: 8px;
  border-radius: var(--radius);
  border: 1px solid var(--line-strong);
  background: var(--surface-2);
  box-shadow: var(--shadow-pop);
  z-index: 10;
}

.theme-title {
  padding: 6px 10px 8px;
  font-size: 9.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}

.theme-item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  height: 34px;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text-soft);
  font-size: 12.5px;
  text-align: left;
  transition: background 0.16s ease, color 0.16s ease;
}

.theme-item:hover {
  background: var(--hover-bg);
  color: var(--text);
}

.theme-item.is-active {
  color: var(--accent);
  background: var(--accent-soft);
}

.theme-check {
  margin-left: auto;
}

.login-link {
  font-size: 13.5px;
  color: var(--text-soft);
  padding: 8px 10px;
  transition: color 0.2s var(--ease);
}

.login-link:hover {
  color: var(--text);
}

.reg-btn {
  height: 36px;
  padding: 0 16px;
  font-size: 13px;
}

.user-wrap {
  position: relative;
}

.user-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 10px 0 6px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--soft-bg);
  transition: border-color 0.2s var(--ease), background 0.2s var(--ease);
}

.user-btn:hover {
  border-color: var(--line-strong);
  background: var(--surface-2);
}

.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
}

.avatar-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, var(--avatar-bg-1), var(--avatar-bg-2));
  border: 1px solid rgba(240, 179, 90, 0.3);
  color: var(--accent);
  font-weight: 700;
  font-size: 13px;
}

.uname {
  font-size: 13px;
  color: var(--text-soft);
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chev {
  color: var(--faint);
}

.menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 224px;
  padding: 8px;
  border-radius: var(--radius);
  border: 1px solid var(--line-strong);
  background: var(--surface-2);
  box-shadow: var(--shadow-pop);
  z-index: 10;
}

.menu-head {
  padding: 10px 12px 12px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 6px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.menu-name {
  font-size: 13.5px;
  font-weight: 600;
}

.menu-email {
  font-size: 11.5px;
  color: var(--faint);
  overflow: hidden;
  text-overflow: ellipsis;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 12px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--text-soft);
  font-size: 13px;
  text-align: left;
  transition: background 0.16s ease, color 0.16s ease;
}

.menu-item:hover {
  background: var(--hover-bg);
  color: var(--text);
}

.menu-item.danger {
  color: var(--danger-ink);
}

.menu-item.danger:hover {
  background: var(--danger-bg);
}

.menu-toggle {
  display: none;
}

.mobile-panel {
  display: none;
  position: absolute;
  top: var(--nav-height);
  left: 0;
  right: 0;
  flex-direction: column;
  padding: 12px 20px 20px;
  gap: 2px;
  background: var(--mobile-nav-bg);
  border-bottom: 1px solid var(--line-strong);
  box-shadow: var(--shadow-pop);
}

.mobile-panel a,
.mobile-logout {
  padding: 12px 6px;
  font-size: 14px;
  color: var(--text-soft);
  text-align: left;
  border: 0;
  background: transparent;
  border-radius: 8px;
}

.mobile-panel a:hover {
  color: var(--text);
}

.mobile-divider {
  height: 1px;
  background: var(--line);
  margin: 8px 0;
}

.mobile-theme {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 2px 6px 6px;
}

.mobile-theme-label {
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}

.mobile-theme-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.mobile-theme-options button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--soft-bg);
  color: var(--muted);
  font-size: 11.5px;
}

.mobile-theme-options button.is-active {
  border-color: rgba(240, 179, 90, 0.4);
  background: var(--accent-soft);
  color: var(--accent);
}
.mobile-cta {
  color: var(--accent) !important;
  font-weight: 600;
}

.mobile-logout {
  color: var(--danger-ink);
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.18s ease, transform 0.18s var(--ease);
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 960px) {
  .links,
  .sound-btn,
  .theme-wrap {
    display: none;
  }
  .nav-inner {
    justify-content: space-between;
    gap: 12px;
  }
  .menu-toggle {
    display: inline-flex;
  }
  .mobile-panel {
    display: flex;
  }
  .uname {
    display: none;
  }
  .login-link {
    display: none;
  }
  .reg-btn {
    display: none;
  }
}

@media (max-width: 400px) {
  .brand-cn {
    display: none;
  }
}
</style>
