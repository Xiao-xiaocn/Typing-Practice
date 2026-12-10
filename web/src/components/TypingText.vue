<script setup>
import { computed, nextTick, ref, watch } from 'vue';

const props = defineProps({
  text: { type: String, default: '' },
  typed: { type: Array, default: () => [] },
  index: { type: Number, default: 0 },
  variant: { type: String, default: 'english' },
});

const root = ref(null);
const chars = computed(() => Array.from(props.text || ''));

function charClass(_char, i) {
  if (i < props.index) {
    return props.typed[i]?.correct ? 'is-correct' : 'is-wrong';
  }
  if (i === props.index) return 'is-current';
  return 'is-pending';
}

function displayChar(ch) {
  if (ch === '\n') return '↵';
  return ch;
}

watch(
  () => props.index,
  async () => {
    await nextTick();
    const container = root.value;
    if (!container) return;
    const active = container.querySelector('.is-current');
    if (!active) return;
    const lineHeight =
      parseFloat(getComputedStyle(container).lineHeight) || active.offsetHeight || 0;
    const top = active.offsetTop;
    const viewTop = container.scrollTop;
    const viewBottom = viewTop + container.clientHeight;
    // 只在当前行真正离开可视区域时滚动，避免同一行内反复触发造成上下抽动
    if (top + lineHeight > viewBottom + 1) {
      container.scrollTop = Math.max(0, top - container.clientHeight + lineHeight * 2);
    } else if (top < viewTop - 1) {
      container.scrollTop = Math.max(0, top - lineHeight);
    }
  }
);
</script>

<template>
  <div ref="root" class="typing-flow" :class="`is-${variant}`">
    <span
      v-for="(ch, i) in chars"
      :key="i"
      class="t-char"
      :class="charClass(ch, i)"
    >
      <template v-if="ch === '\n'">↵</template>
      <template v-else>{{ displayChar(ch) }}</template>
      <template v-if="ch === '\n'">{{ '\n' }}</template>
    </span>
  </div>
</template>

<style scoped>
.typing-flow {
  position: relative;
  width: 100%;
  max-height: min(46vh, 400px);
  overflow-y: auto;
  overflow-anchor: none;
  white-space: pre-wrap;
  word-break: normal;
  overflow-wrap: break-word;
  font-family: var(--font-mono);
  font-size: clamp(19px, 2.3vw, 27px);
  line-height: 2.05;
  letter-spacing: 0.015em;
  color: var(--faint);
  padding: 6px 2px;
  scrollbar-width: none;
}

.typing-flow::-webkit-scrollbar {
  display: none;
}

.typing-flow.is-keys {
  font-size: clamp(18px, 2.2vw, 25px);
  letter-spacing: 0.04em;
}

.typing-flow.is-chinese {
  font-family: var(--font-sans);
  font-size: clamp(23px, 2.8vw, 32px);
  line-height: 2;
  letter-spacing: 0.09em;
  word-break: break-all;
}

.typing-flow.is-code {
  font-size: clamp(15px, 1.8vw, 18.5px);
  line-height: 1.95;
  white-space: pre-wrap;
  tab-size: 2;
}

.t-char {
  position: relative;
  transition: color 0.1s ease;
  border-radius: 3px;
}

.t-char.is-pending {
  color: var(--typing-pending);
}

.t-char.is-correct {
  color: var(--typing-correct);
}

.t-char.is-wrong {
  color: var(--coral);
  background: var(--coral-soft);
  text-decoration: underline;
  text-decoration-color: var(--coral);
  text-underline-offset: 4px;
}

.t-char.is-current {
  color: var(--accent-strong);
  background: var(--accent-soft);
  box-shadow: inset 0 -2px 0 var(--accent);
  animation: caretPulse 1.2s ease-in-out infinite;
}

@keyframes caretPulse {
  0%, 100% {
    box-shadow: inset 0 -2px 0 rgba(240, 179, 90, 0.85);
  }
  50% {
    box-shadow: inset 0 -2px 0 rgba(240, 179, 90, 0.3);
  }
}

@media (max-width: 640px) {
  .typing-flow {
    max-height: 38vh;
    font-size: 19px;
    line-height: 2;
  }
  .typing-flow.is-chinese {
    font-size: 23px;
    letter-spacing: 0.06em;
  }
  .typing-flow.is-code {
    font-size: 14.5px;
  }
}
</style>
