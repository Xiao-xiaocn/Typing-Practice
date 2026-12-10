<script setup>
import { onMounted, onUnmounted } from 'vue';
import SiteNav from './components/SiteNav.vue';
import ToastStack from './components/ToastStack.vue';
import { useAuthStore } from './stores/auth';
import { toast } from './lib/toast';

const auth = useAuthStore();

function handleUnauthorized() {
  if (auth.isLoggedIn) {
    auth.logout();
    toast('登录状态已失效，请重新登录', 'error');
  }
}

onMounted(() => window.addEventListener('keyflow:unauthorized', handleUnauthorized));
onUnmounted(() => window.removeEventListener('keyflow:unauthorized', handleUnauthorized));
</script>

<template>
  <SiteNav />
  <router-view v-slot="{ Component }">
    <transition name="route-fade" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>
  <ToastStack />
</template>
