export function formatDate(ts, withTime = false) {
  if (!ts) return '—';
  const d = new Date(Number(ts));
  const pad = (n) => String(n).padStart(2, '0');
  const base = `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  return withTime ? `${base} ${pad(d.getHours())}:${pad(d.getMinutes())}` : base;
}

export function formatNumber(value) {
  const num = Number(value || 0);
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(Math.round(num));
}

export function formatDuration(ms) {
  const total = Math.round((Number(ms) || 0) / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  }
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const CATEGORY_LABELS = {
  keys: '键位练习',
  english: '英文打字',
  chinese: '中文打字',
  shuangpin: '小鹤双拼',
  code: '编程语言',
  custom: '自定义文章',
};

export const DIFFICULTY_LABELS = {
  1: '入门',
  2: '进阶',
  3: '熟练',
  4: '挑战',
  5: '大师',
};
