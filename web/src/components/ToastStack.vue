<script setup>
import { toasts, dismissToast } from '../lib/toast';
import AppIcon from './AppIcon.vue';

const iconMap = {
  success: 'check',
  error: 'alert',
  info: 'info',
};
</script>

<template>
  <Teleport to="body">
    <div class="toast-stack" role="status" aria-live="polite">
      <TransitionGroup name="toast">
        <div v-for="item in toasts" :key="item.id" class="toast" :class="`is-${item.type}`">
          <span class="toast-icon"><AppIcon :name="iconMap[item.type] || 'info'" :size="16" /></span>
          <span class="toast-text">{{ item.message }}</span>
          <button class="toast-close" type="button" aria-label="关闭提示" @click="dismissToast(item.id)">
            <AppIcon name="close" :size="14" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-stack {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: min(360px, calc(100vw - 32px));
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: var(--surface-3);
  border: 1px solid var(--line-strong);
  box-shadow: var(--shadow-pop);
  font-size: 13px;
  color: var(--text-soft);
}

.toast-icon {
  width: 24px;
  height: 24px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  background: var(--soft-bg);
  color: var(--muted);
}

.toast.is-success .toast-icon {
  color: var(--mint);
  background: var(--mint-soft);
}

.toast.is-error .toast-icon {
  color: var(--coral);
  background: var(--coral-soft);
}

.toast.is-info .toast-icon {
  color: var(--blue);
  background: var(--blue-soft);
}

.toast-text {
  flex: 1;
  line-height: 1.5;
  padding-top: 1px;
}

.toast-close {
  border: 0;
  background: transparent;
  color: var(--faint);
  padding: 2px;
  border-radius: 6px;
  display: inline-flex;
}

.toast-close:hover {
  color: var(--text);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.26s var(--ease);
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.98);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

@media (max-width: 640px) {
  .toast-stack {
    right: 16px;
    left: 16px;
    bottom: 16px;
    max-width: none;
  }
}
</style>
