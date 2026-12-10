import { reactive } from 'vue';

export const toasts = reactive([]);
let seq = 0;

export function dismissToast(id) {
  const index = toasts.findIndex((item) => item.id === id);
  if (index >= 0) toasts.splice(index, 1);
}

export function toast(message, type = 'success', duration = 3200) {
  const id = ++seq;
  toasts.push({ id, message, type });
  window.setTimeout(() => dismissToast(id), duration);
  return id;
}
