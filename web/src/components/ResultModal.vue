<script setup>
import { computed, onUnmounted, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import { formatDuration } from '../lib/format';

const props = defineProps({
  open: { type: Boolean, default: false },
  result: { type: Object, default: null },
  extra: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  isLoggedIn: { type: Boolean, default: false },
  hasNext: { type: Boolean, default: false },
  showStats: { type: Boolean, default: false },
  title: { type: String, default: '' },
  categoryName: { type: String, default: '' },
  metric: { type: String, default: 'wpm' },
  unitLabel: { type: String, default: '' },
});

const emit = defineEmits(['retry', 'next', 'close', 'login', 'leaderboard', 'stats']);

const primaryValue = computed(() => {
  if (!props.result) return 0;
  return props.metric === 'cpm' ? props.result.cpm : props.result.wpm;
});

const unit = computed(() => {
  if (props.unitLabel) return props.unitLabel;
  return props.metric === 'cpm' ? '字 / 分钟' : 'WPM';
});
const accuracy = computed(() => (props.result ? props.result.accuracy.toFixed(1) : '0.0'));

function onEnter(event) {
  if (!props.open || !props.result) return;
  if (event.key !== 'Enter' || event.repeat || event.isComposing) return;
  // 焦点在弹窗按钮上时交给按钮自身的点击行为
  if (document.activeElement?.tagName === 'BUTTON') return;
  event.preventDefault();
  if (props.hasNext) emit('next');
  else emit('close');
}

watch(
  () => props.open,
  (open) => {
    if (open) window.addEventListener('keydown', onEnter);
    else window.removeEventListener('keydown', onEnter);
  },
  { immediate: true }
);

onUnmounted(() => window.removeEventListener('keydown', onEnter));
</script>

<template>
  <Teleport to="body">
    <Transition name="result">
      <div v-if="open && result" class="overlay">
        <div class="panel">
          <div class="glow" aria-hidden="true"></div>
          <header class="head">
            <span class="eyebrow">Session Complete</span>
            <h2 class="display">练习完成</h2>
            <p class="sub">{{ title }}<span v-if="categoryName"> · {{ categoryName }}</span></p>
            <div class="badges">
              <span v-if="extra?.isRecord" class="badge badge-accent">
                <AppIcon name="crown" :size="12" /> 新的个人纪录
              </span>
              <span v-if="extra?.rank" class="badge">
                <AppIcon name="medal" :size="12" /> 本关排名第 {{ extra.rank }} 名
              </span>
            </div>
          </header>

          <div class="hero">
            <span class="hero-value">{{ primaryValue }}</span>
            <span class="hero-unit">{{ unit }}</span>
          </div>

          <div class="stats">
            <div class="stat">
              <span class="stat-key">正确率</span>
              <span class="stat-value">{{ accuracy }}<i>%</i></span>
            </div>
            <div class="stat">
              <span class="stat-key">用时</span>
              <span class="stat-value">{{ formatDuration(result.durationMs) }}</span>
            </div>
            <div class="stat">
              <span class="stat-key">输入字符</span>
              <span class="stat-value">{{ result.chars }}</span>
            </div>
            <div class="stat">
              <span class="stat-key">错误次数</span>
              <span class="stat-value" :class="{ 'is-bad': result.errors > 0 }">{{ result.errors }}</span>
            </div>
          </div>

          <div v-if="!isLoggedIn" class="note">
            <AppIcon name="info" :size="15" />
            <span>登录后可保存成绩，并参与排行榜。</span>
            <button type="button" @click="emit('login')">去登录</button>
          </div>
          <div v-else-if="loading" class="note">
            <span class="spinner"></span>
            <span>正在保存成绩…</span>
          </div>

          <div class="actions">
            <button class="btn btn-ghost" type="button" @click="emit('retry')">
              <AppIcon name="refresh" :size="16" /> 再练一次
            </button>
            <button v-if="hasNext" class="btn btn-primary" type="button" @click="emit('next')">
              下一关 <AppIcon name="arrow-right" :size="16" />
            </button>
            <button v-else class="btn btn-primary" type="button" @click="emit('close')">
              完成
            </button>
          </div>

          <p class="enter-tip">
            <kbd>Enter</kbd>
            <span>{{ hasNext ? '进入下一关' : '完成本次练习' }}</span>
          </p>

          <div class="result-links">
            <button class="board-link" type="button" @click="emit('leaderboard')">
              查看排行榜 <AppIcon name="arrow-right" :size="14" />
            </button>
            <button v-if="showStats" class="board-link" type="button" @click="emit('stats')">
              键位统计 <AppIcon name="chart" :size="14" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 170;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: var(--overlay);
  backdrop-filter: blur(8px);
}

.panel {
  position: relative;
  width: 100%;
  max-width: 460px;
  padding: 34px 32px 26px;
  border-radius: var(--radius-xl);
  border: 1px solid var(--line-strong);
  background: var(--surface);
  box-shadow: var(--shadow-pop);
  overflow: hidden;
  text-align: center;
}

.glow {
  position: absolute;
  top: -120px;
  left: 50%;
  width: 300px;
  height: 220px;
  transform: translateX(-50%);
  background: radial-gradient(closest-side, rgba(240, 179, 90, 0.22), transparent 70%);
  pointer-events: none;
}

.head {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.head h2 {
  font-size: 32px;
  margin-top: 4px;
}

.sub {
  font-size: 13px;
  color: var(--muted);
}

.badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 10px;
  min-height: 24px;
}

.hero {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 10px;
  margin: 22px 0 20px;
}

.hero-value {
  font-family: var(--font-mono);
  font-size: 64px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.04em;
  color: var(--accent-strong);
  text-shadow: 0 0 40px rgba(240, 179, 90, 0.25);
}

.hero-unit {
  font-size: 12.5px;
  color: var(--muted);
  letter-spacing: 0.08em;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: var(--line);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 13px 8px;
  background: var(--surface);
}

.stat-key {
  font-size: 10.5px;
  color: var(--faint);
  letter-spacing: 0.05em;
}

.stat-value {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-soft);
}

.stat-value i {
  font-style: normal;
  font-size: 10px;
  color: var(--faint);
  margin-left: 2px;
}

.stat-value.is-bad {
  color: var(--coral);
}

.note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  background: var(--soft-bg);
  border: 1px solid var(--line);
  color: var(--muted);
  font-size: 12px;
}

.note button {
  border: 0;
  background: transparent;
  color: var(--accent);
  font-size: 12px;
  font-weight: 600;
  padding: 0;
}

.note :deep(.spinner) {
  width: 14px;
  height: 14px;
}

.actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 22px;
}

.actions .btn {
  flex: 1;
}

.enter-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 12px;
  font-size: 11px;
  color: var(--faint);
}

.enter-tip kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 20px;
  padding: 0 6px;
  border: 1px solid var(--line-strong);
  border-radius: 5px;
  background: var(--soft-bg);
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--muted);
}

.board-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 0;
  background: transparent;
  color: var(--faint);
  font-size: 12.5px;
  transition: color 0.2s ease;
}

.result-links {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin-top: 16px;
}

.board-link:hover {
  color: var(--accent);
}

.result-enter-active,
.result-leave-active {
  transition: opacity 0.26s ease;
}

.result-enter-active .panel,
.result-leave-active .panel {
  transition: transform 0.32s var(--ease), opacity 0.24s ease;
}

.result-enter-from,
.result-leave-to {
  opacity: 0;
}

.result-enter-from .panel,
.result-leave-to .panel {
  transform: translateY(18px) scale(0.98);
  opacity: 0;
}

@media (max-width: 520px) {
  .panel {
    padding: 28px 20px 22px;
  }
  .hero-value {
    font-size: 52px;
  }
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
