<script setup>
import { computed, onMounted, onUnmounted, reactive } from 'vue';
import { SHUANGPIN_KEY_MAP } from '../lib/shuangpin';

const props = defineProps({
  nextChar: { type: String, default: '' },
  fingerHints: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
  shuangpinHints: { type: Boolean, default: false },
});

const fingerNames = {
  1: '左手小指',
  2: '左手无名指',
  3: '左手中指',
  4: '左手食指',
  5: '右手食指',
  6: '右手中指',
  7: '右手无名指',
  8: '右手小指',
  9: '拇指',
};

const fingerColors = {
  1: '#ff8b7e',
  2: '#f0b35a',
  3: '#63d8b6',
  4: '#6aa8ff',
  5: '#8fbcff',
  6: '#4fd1c5',
  7: '#e7c46b',
  8: '#ff9f95',
  9: '#9b8cff',
};

const rows = [
  [
    { code: '`', sup: '~', finger: 1 },
    { code: '1', sup: '!', finger: 1 },
    { code: '2', sup: '@', finger: 2 },
    { code: '3', sup: '#', finger: 3 },
    { code: '4', sup: '$', finger: 4 },
    { code: '5', sup: '%', finger: 4 },
    { code: '6', sup: '^', finger: 5 },
    { code: '7', sup: '&', finger: 5 },
    { code: '8', sup: '*', finger: 6 },
    { code: '9', sup: '(', finger: 7 },
    { code: '0', sup: ')', finger: 8 },
    { code: '-', sup: '_', finger: 8 },
    { code: '=', sup: '+', finger: 8 },
    { code: 'backspace', label: '⌫', mod: true, w: 1.9, finger: 8 },
  ],
  [
    { code: 'tab', label: 'Tab', mod: true, w: 1.45, finger: 1 },
    { code: 'q', finger: 1, letter: true },
    { code: 'w', finger: 2, letter: true },
    { code: 'e', finger: 3, letter: true },
    { code: 'r', finger: 4, letter: true },
    { code: 't', finger: 4, letter: true },
    { code: 'y', finger: 5, letter: true },
    { code: 'u', finger: 5, letter: true },
    { code: 'i', finger: 6, letter: true },
    { code: 'o', finger: 7, letter: true },
    { code: 'p', finger: 8, letter: true },
    { code: '[', sup: '{', finger: 8 },
    { code: ']', sup: '}', finger: 8 },
    { code: '\\', sup: '|', finger: 8, w: 1.15 },
  ],
  [
    { code: 'caps', label: 'Caps', mod: true, w: 1.75, finger: 1 },
    { code: 'a', finger: 1, letter: true },
    { code: 's', finger: 2, letter: true },
    { code: 'd', finger: 3, letter: true },
    { code: 'f', finger: 4, letter: true },
    { code: 'g', finger: 4, letter: true },
    { code: 'h', finger: 5, letter: true },
    { code: 'j', finger: 5, letter: true },
    { code: 'k', finger: 6, letter: true },
    { code: 'l', finger: 7, letter: true },
    { code: ';', sup: ':', finger: 8 },
    { code: "'", sup: '"', finger: 8 },
    { code: 'enter', label: 'Enter', mod: true, w: 2.05, finger: 8 },
  ],
  [
    { code: 'shift-left', label: 'Shift', mod: true, w: 2.3, finger: 1 },
    { code: 'z', finger: 1, letter: true },
    { code: 'x', finger: 2, letter: true },
    { code: 'c', finger: 3, letter: true },
    { code: 'v', finger: 4, letter: true },
    { code: 'b', finger: 4, letter: true },
    { code: 'n', finger: 5, letter: true },
    { code: 'm', finger: 5, letter: true },
    { code: ',', sup: '<', finger: 6 },
    { code: '.', sup: '>', finger: 7 },
    { code: '/', sup: '?', finger: 8 },
    { code: 'shift-right', label: 'Shift', mod: true, w: 2.3, finger: 8 },
  ],
  [
    { code: 'ctrl-left', label: 'Ctrl', mod: true, w: 1.25, finger: 1 },
    { code: 'alt-left', label: 'Alt', mod: true, w: 1.25, finger: 1 },
    { code: 'space', label: 'Space', mod: true, w: 6.2, finger: 9 },
    { code: 'alt-right', label: 'Alt', mod: true, w: 1.25, finger: 8 },
    { code: 'ctrl-right', label: 'Ctrl', mod: true, w: 1.25, finger: 8 },
  ],
];

const symbolToBase = {
  '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8',
  '(': '9', ')': '0', '_': '-', '+': '=', '{': '[', '}': ']', '|': '\\',
  ':': ';', '"': "'", '<': ',', '>': '.', '?': '/', '~': '`',
};

const pressed = reactive(new Set());
const timers = new Map();

const target = computed(() => {
  const ch = props.nextChar;
  if (!ch) return null;
  if (ch === '\n') return { code: 'enter', shift: false };
  if (ch === ' ') return { code: 'space', shift: false };
  if (ch === '\t') return { code: 'tab', shift: false };
  if (/[A-Z]/.test(ch)) return { code: ch.toLowerCase(), shift: true };
  if (symbolToBase[ch]) return { code: symbolToBase[ch], shift: true };
  return { code: ch.toLowerCase(), shift: false };
});

function keyFor(char) {
  const lower = char.toLowerCase();
  for (const row of rows) {
    for (const key of row) {
      if (key.code === lower) return key;
    }
  }
  return null;
}

const nextFinger = computed(() => {
  if (!target.value) return null;
  const key = keyFor(target.value.code);
  return key ? key.finger : null;
});

const nextKeyLabel = computed(() => {
  if (!props.nextChar) return '';
  if (props.nextChar === ' ') return 'Space';
  if (props.nextChar === '\n') return 'Enter';
  return props.nextChar;
});

const fingerName = computed(() => (nextFinger.value ? fingerNames[nextFinger.value] : ''));
const fingerColor = computed(() => (nextFinger.value ? fingerColors[nextFinger.value] : 'var(--accent)'));

function isNext(key) {
  if (!target.value) return false;
  if (key.code === target.value.code) return true;
  if (target.value.shift && key.code === 'shift-left') return true;
  return false;
}

function mapEventToCode(event) {
  const key = event.key;
  if (key === ' ') return 'space';
  if (key === 'Enter') return 'enter';
  if (key === 'Backspace') return 'backspace';
  if (key === 'Tab') return 'tab';
  if (key === 'Shift') return 'shift-left';
  if (key.length === 1) {
    const lower = key.toLowerCase();
    if (symbolToBase[key]) return symbolToBase[key];
    return lower;
  }
  return '';
}

function onKeyDown(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const code = mapEventToCode(event);
  if (!code) return;
  pressed.add(code);
  if (timers.has(code)) window.clearTimeout(timers.get(code));
  timers.set(
    code,
    window.setTimeout(() => {
      pressed.delete(code);
      timers.delete(code);
    }, 140)
  );
}

onMounted(() => window.addEventListener('keydown', onKeyDown));
onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown);
  timers.forEach((timer) => window.clearTimeout(timer));
});
</script>

<template>
  <div class="keyboard" :class="{ 'is-compact': compact, 'with-fingers': fingerHints }">
    <div v-if="!compact && nextChar" class="kb-head">
      <span class="kb-next">
        下一个键
        <kbd>{{ nextKeyLabel }}</kbd>
      </span>
      <span v-if="fingerHints && nextFinger" class="kb-finger">
        <i :style="{ background: fingerColor }"></i>{{ fingerName }}
      </span>
    </div>

    <div class="kb-rows">
      <div v-for="(row, rowIndex) in rows" :key="rowIndex" class="kb-row">
        <div
          v-for="key in row"
          :key="key.code"
          class="key"
          :class="[
            `finger-${key.finger}`,
            {
              'is-next': isNext(key),
              'is-down': pressed.has(key.code === 'space' ? 'space' : key.code),
              'is-mod': key.mod,
              'is-letter': key.letter,
            },
          ]"
          :style="{ flexGrow: key.w || 1 }"
        >
          <span class="key-main">{{ key.letter ? key.code.toUpperCase() : key.label || key.code }}</span>
          <span v-if="key.sup" class="key-sup">{{ key.sup }}</span>
          <span v-if="shuangpinHints && key.letter" class="key-map">
            {{ SHUANGPIN_KEY_MAP[key.code] }}
          </span>
          <span v-if="key.code === 'space' && !compact" class="key-space-hint">拇指</span>
        </div>
      </div>
    </div>

    <div v-if="fingerHints && !compact" class="finger-legend">
      <span v-for="(name, id) in fingerNames" :key="id" class="legend-item">
        <i :style="{ background: fingerColors[id] }"></i>{{ name }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.keyboard {
  width: 100%;
  padding: 18px 18px 14px;
  background: var(--keyboard-shell);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  user-select: none;
  transition: background 0.3s ease, border-color 0.3s ease;
}

.kb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 0 4px 12px;
  font-size: 12px;
  color: var(--muted);
}

.kb-next {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.kb-next kbd {
  min-width: 30px;
  height: 26px;
  padding: 0 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  border: 1px solid rgba(240, 179, 90, 0.35);
  background: var(--accent-soft);
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
}

.kb-finger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.kb-finger i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.kb-rows {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kb-row {
  display: flex;
  gap: 6px;
}

.key {
  position: relative;
  height: 46px;
  flex-basis: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  border-radius: 9px;
  border: 1px solid var(--key-border);
  background: linear-gradient(180deg, var(--key-bg-1), var(--key-bg-2));
  box-shadow: var(--key-shadow);
  color: var(--key-ink);
  font-family: var(--font-mono);
  font-size: 12.5px;
  transition: transform 0.1s ease, background 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
  overflow: hidden;
}

.key-main {
  line-height: 1.1;
  transition: color 0.16s ease;
}

.key-sup {
  font-size: 8.5px;
  color: var(--faint);
  line-height: 1;
}

.key-map {
  max-width: 100%;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.01em;
  color: var(--violet);
  opacity: 0.95;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: clip;
  pointer-events: none;
}

.key.is-next .key-map {
  color: inherit;
  opacity: 0.62;
}

.key.is-mod {
  font-family: var(--font-sans);
  font-size: 10.5px;
  color: var(--faint);
  background: linear-gradient(180deg, var(--key-mod-bg-1), var(--key-mod-bg-2));
}

.key-space-hint {
  position: absolute;
  right: 12px;
  bottom: 5px;
  font-size: 8.5px;
  color: var(--faint);
  font-family: var(--font-sans);
}

/* 指法着色 */
.with-fingers .key[class*='finger-']::after {
  content: "";
  position: absolute;
  left: 5px;
  right: 5px;
  bottom: 3px;
  height: 2.5px;
  border-radius: 99px;
  opacity: 0.85;
}

.with-fingers .key.finger-1::after { background: #ff8b7e; }
.with-fingers .key.finger-2::after { background: #f0b35a; }
.with-fingers .key.finger-3::after { background: #63d8b6; }
.with-fingers .key.finger-4::after { background: #6aa8ff; }
.with-fingers .key.finger-5::after { background: #8fbcff; }
.with-fingers .key.finger-6::after { background: #4fd1c5; }
.with-fingers .key.finger-7::after { background: #e7c46b; }
.with-fingers .key.finger-8::after { background: #ff9f95; }
.with-fingers .key.finger-9::after { background: #9b8cff; }

.with-fingers .key.finger-1 { background-color: rgba(255, 139, 126, 0.045); }
.with-fingers .key.finger-2 { background-color: rgba(240, 179, 90, 0.045); }
.with-fingers .key.finger-3 { background-color: rgba(99, 216, 182, 0.045); }
.with-fingers .key.finger-4 { background-color: rgba(106, 168, 255, 0.045); }
.with-fingers .key.finger-5 { background-color: rgba(143, 188, 255, 0.045); }
.with-fingers .key.finger-6 { background-color: rgba(79, 209, 197, 0.045); }
.with-fingers .key.finger-7 { background-color: rgba(231, 196, 107, 0.045); }
.with-fingers .key.finger-8 { background-color: rgba(255, 159, 149, 0.045); }
.with-fingers .key.finger-9 { background-color: rgba(155, 140, 255, 0.06); }

.key.is-next {
  border-color: rgba(240, 179, 90, 0.75);
  background: linear-gradient(180deg, var(--key-next-bg-1), var(--key-next-bg-2));
  color: var(--key-next-ink);
  box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(240, 179, 90, 0.25),
    0 8px 24px -8px rgba(240, 179, 90, 0.55);
  animation: nextPulse 2s ease-in-out infinite;
  z-index: 1;
}

.key.is-next .key-sup {
  color: inherit;
  opacity: 0.65;
}

.key.is-next::after {
  opacity: 1 !important;
}

.key.is-down {
  transform: translateY(1.5px);
  background: var(--key-down-bg);
  box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.08), 0 0 20px -4px rgba(240, 179, 90, 0.35);
}

@keyframes nextPulse {
  0%, 100% {
    box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(240, 179, 90, 0.25),
      0 8px 24px -8px rgba(240, 179, 90, 0.5);
  }
  50% {
    box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(240, 179, 90, 0.4),
      0 10px 32px -6px rgba(240, 179, 90, 0.7);
  }
}

.finger-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 16px;
  padding-top: 12px;
  margin-top: 10px;
  border-top: 1px solid var(--line);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 10.5px;
  color: var(--faint);
}

.legend-item i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.keyboard.is-compact {
  padding: 12px;
  border-radius: var(--radius);
}

.is-compact .key {
  height: 30px;
  border-radius: 6px;
  font-size: 9.5px;
}

.is-compact .kb-row {
  gap: 4px;
}

.is-compact .kb-rows {
  gap: 4px;
}

.is-compact .key-sup {
  display: none;
}

.is-compact .key.is-mod {
  font-size: 8px;
}

@media (max-width: 760px) {
  .keyboard {
    padding: 12px;
  }
  .key {
    height: 38px;
    font-size: 11px;
  }
  .key-map {
    display: none;
  }
  .kb-row {
    gap: 4px;
  }
  .kb-rows {
    gap: 4px;
  }
  .finger-legend {
    display: none;
  }
}
</style>
