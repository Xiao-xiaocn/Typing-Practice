<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppIcon from '../components/AppIcon.vue';
import KeyBoard from '../components/KeyBoard.vue';
import TypingText from '../components/TypingText.vue';
import ShuangpinBoard from '../components/ShuangpinBoard.vue';
import ResultModal from '../components/ResultModal.vue';
import { api } from '../api';
import { useAuthStore } from '../stores/auth';
import { useSettingsStore } from '../stores/settings';
import { toast } from '../lib/toast';
import { playFinishSound, playKeySound } from '../lib/sound';
import { DIFFICULTY_LABELS, formatTime } from '../lib/format';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const settings = useSettingsStore();

const session = ref(null);
const loading = ref(true);
const loadError = ref('');

const typed = ref([]);
const mismatchCount = ref(0);
const started = ref(false);
const elapsedMs = ref(0);
const finished = ref(false);
const keystrokes = ref(0);
const errors = ref(0);
const focused = ref(false);
const resultOpen = ref(false);
const currentResult = ref(null);
const extra = ref(null);
const submitting = ref(false);

const inputRef = ref(null);
const imeRef = ref(null);
const imeBoardRef = ref(null);
const engBoardRef = ref(null);
let timerId = null;
let startTs = 0;

const isCustom = computed(() => route.name === 'custom-practice');
const chars = computed(() => Array.from(session.value?.text || ''));
const index = computed(() => typed.value.length);

const IME_MAX_LINE = 28;
const ENG_MAX_LINE = 60;

function splitTextLines(text, maxChars, locale) {
  const all = Array.from(text);
  if (!all.length) return [{ start: 0, end: 0, chars: [] }];

  const count = Math.max(1, Math.ceil(all.length / maxChars));
  const target = Math.ceil(all.length / count);
  const isPunct = (value) =>
    /^[，。！？；：、,.!?;:…—"'”’）】》〉」』]$/.test(value);
  const isSpace = (value) => /^\s+$/.test(value);
  const lines = [];

  let segmenter = null;
  try {
    segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
  } catch {
    segmenter = null;
  }

  if (!segmenter) {
    for (let start = 0; start < all.length; start += target) {
      const end = Math.min(start + target, all.length);
      lines.push(all.slice(start, end));
    }
  } else {
    const atoms = [];
    for (const { segment } of segmenter.segment(text)) {
      const chars = Array.from(segment);
      if (chars.length > target) {
        for (let i = 0; i < chars.length; i += target) {
          atoms.push(chars.slice(i, i + target).join(''));
        }
      } else {
        atoms.push(segment);
      }
    }

    let current = '';
    for (const atom of atoms) {
      const currentLength = Array.from(current).length;
      const atomLength = Array.from(atom).length;
      if (
        current &&
        currentLength + atomLength > target &&
        !isPunct(atom) &&
        !isSpace(atom)
      ) {
        lines.push(Array.from(current));
        current = atom;
      } else {
        current += atom;
      }
    }
    if (current) lines.push(Array.from(current));
  }

  let cursor = 0;
  return lines.map((chars) => {
    const start = cursor;
    cursor += chars.length;
    return { start, end: cursor, chars };
  });
}

const imeLines = computed(() =>
  splitTextLines(session.value?.text || '', IME_MAX_LINE, 'zh')
);
const engLines = computed(() =>
  splitTextLines(session.value?.text || '', ENG_MAX_LINE, 'en')
);
const activeLineIndex = computed(() => {
  const found = imeLines.value.findIndex((line) => index.value < line.end);
  return found === -1 ? imeLines.value.length - 1 : found;
});
const activeLine = computed(() => imeLines.value[activeLineIndex.value]);
const engActiveLineIndex = computed(() => {
  const found = engLines.value.findIndex((line) => index.value < line.end);
  return found === -1 ? engLines.value.length - 1 : found;
});
function typedForLine(line) {
  return typed.value.slice(line.start, Math.min(index.value, line.end));
}
const activeLineWrong = computed(() => {
  const line = activeLine.value;
  if (!line) return 0;
  return typed.value.slice(line.start, line.end).filter((item) => !item.correct).length;
});

function imeCharClass(line, i) {
  const global = line.start + i;
  if (global < index.value) {
    return typed.value[global]?.correct ? 'is-correct' : 'is-wrong';
  }
  if (global === index.value) return 'is-current';
  return 'is-pending';
}

function imeLineChar(line, i) {
  const global = line.start + i;
  if (global < index.value && typed.value[global]) return typed.value[global].char;
  return line.chars[i];
}

function keepActiveLineVisible(boardRef) {
  const board = boardRef.value;
  if (!board) return;
  const active = board.querySelector('.ime-pair.is-active');
  if (!active) return;
  const boardRect = board.getBoundingClientRect();
  const activeRect = active.getBoundingClientRect();
  const top = activeRect.top - boardRect.top + board.scrollTop;
  const bottom = top + activeRect.height;
  const pad = 10;
  if (top < board.scrollTop + pad) {
    board.scrollTop = Math.max(0, top - pad);
  } else if (bottom > board.scrollTop + board.clientHeight - pad) {
    board.scrollTop = bottom - board.clientHeight + pad;
  }
}

watch(activeLineIndex, () => {
  if (!isIme.value) return;
  nextTick(() => keepActiveLineVisible(imeBoardRef));
});

watch(engActiveLineIndex, () => {
  if (variant.value !== 'english') return;
  nextTick(() => keepActiveLineVisible(engBoardRef));
});

const nextChar = computed(() => chars.value[index.value] || '');
const isShuangpin = computed(() => Boolean(session.value?.tokens?.length));
const isIme = computed(() => session.value?.inputMode === 'ime');
const metric = computed(() => session.value?.metric || 'wpm');
const variant = computed(() => {
  if (isShuangpin.value) return 'keys';
  if (session.value?.categoryId === 'chinese') return 'chinese';
  return session.value?.variant || 'english';
});
const correctCount = computed(() => typed.value.filter((item) => item.correct).length);
const seconds = computed(() => elapsedMs.value / 1000);
const liveWpm = computed(() =>
  seconds.value > 0.05 ? Math.round(correctCount.value / 5 / (seconds.value / 60)) : 0
);
const liveCpm = computed(() =>
  seconds.value > 0.05 ? Math.round(correctCount.value / (seconds.value / 60)) : 0
);
const liveAccuracy = computed(() => {
  if (!keystrokes.value) return 100;
  const value = ((keystrokes.value - errors.value) / keystrokes.value) * 100;
  return Math.max(0, Math.min(100, Math.round(value * 10) / 10));
});
const progress = computed(() =>
  chars.value.length ? Math.min(100, (index.value / chars.value.length) * 100) : 0
);
const speedValue = computed(() => (metric.value === 'cpm' ? liveCpm.value : liveWpm.value));
const speedUnit = computed(() => (metric.value === 'cpm' ? '字/分' : 'WPM'));
const hasNext = computed(() => Boolean(session.value?.nextLevelId));
const backPath = computed(() =>
  isCustom.value ? '/custom' : `/practice/${session.value?.categoryId || ''}`
);
const difficultyLabel = computed(() => {
  const difficulty = session.value?.level?.difficulty;
  return difficulty ? DIFFICULTY_LABELS[difficulty] : '';
});

function focusInput() {
  if (loading.value || !session.value || finished.value) return;
  if (isIme.value) {
    const el = imeRef.value;
    el?.focus();
    if (el) el.setSelectionRange(el.value.length, el.value.length);
  } else {
    inputRef.value?.focus();
  }
}

function stopTimer() {
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  if (started.value) return;
  started.value = true;
  startTs = performance.now();
  timerId = window.setInterval(() => {
    elapsedMs.value = performance.now() - startTs;
  }, 137);
}

function resetEngine(focusAfter = true) {
  stopTimer();
  typed.value = [];
  mismatchCount.value = 0;
  started.value = false;
  elapsedMs.value = 0;
  finished.value = false;
  keystrokes.value = 0;
  errors.value = 0;
  resultOpen.value = false;
  currentResult.value = null;
  extra.value = null;
  submitting.value = false;
  startTs = 0;
  nextTick(() => {
    if (imeRef.value) imeRef.value.value = '';
    if (focusAfter) focusInput();
  });
}

function pushChar(ch) {
  if (finished.value || !session.value) return;
  if (index.value >= chars.value.length) return;
  startTimer();
  const expected = chars.value[index.value];
  const correct = ch === expected;
  typed.value.push({ char: ch, correct });
  keystrokes.value += 1;
  if (!correct) errors.value += 1;
  playKeySound(correct);

  // 代码缩进自动跳过，避免整行空白逐个敲击
  if (correct && expected === '\n') {
    while (index.value < chars.value.length && chars.value[index.value] === ' ') {
      typed.value.push({ char: ' ', correct: true });
    }
  }

  if (index.value >= chars.value.length) finishSession();
}

function backspace() {
  if (finished.value || !typed.value.length) return;
  typed.value.pop();
}

function onKeydown(event) {
  if (isIme.value) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === 'Tab') {
    event.preventDefault();
    return;
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    restart();
    return;
  }
  if (event.key === 'Backspace') {
    event.preventDefault();
    backspace();
    return;
  }
  if (finished.value) return;
  let ch = event.key;
  if (ch === 'Enter') ch = '\n';
  if (ch.length !== 1) return;
  event.preventDefault();
  pushChar(ch);
}

function setImeInput(el, lineStart) {
  if (!el) {
    if (imeRef.value && !document.contains(imeRef.value)) imeRef.value = null;
    return;
  }
  imeRef.value = el;
  const key = String(lineStart);
  if (el.dataset.imeLine === key) return;
  el.dataset.imeLine = key;
  const line = activeLine.value;
  el.value = typed.value
    .slice(line.start, index.value)
    .map((item) => item.char)
    .join('');
  nextTick(() => {
    if (!imeRef.value) return;
    imeRef.value.focus();
    imeRef.value.setSelectionRange(imeRef.value.value.length, imeRef.value.value.length);
  });
}

function applyImeValue(value) {
  if (finished.value || !session.value) return;
  const line = activeLine.value;
  const raw = Array.from(value).slice(0, line.chars.length);
  if (imeRef.value && raw.length !== Array.from(value).length) {
    imeRef.value.value = raw.join('');
  }
  if (!raw.length) {
    typed.value = typed.value.slice(0, line.start);
    mismatchCount.value = typed.value.filter((item) => !item.correct).length;
    return;
  }
  startTimer();
  const prevLength = typed.value.length;
  const nextTyped = raw.map((ch, i) => ({
    char: ch,
    correct: ch === line.chars[i],
  }));
  typed.value = typed.value.slice(0, line.start).concat(nextTyped);
  const nextLength = typed.value.length;
  if (nextLength > prevLength) {
    keystrokes.value += nextLength - prevLength;
    for (let i = prevLength; i < nextLength; i += 1) {
      if (!typed.value[i].correct) errors.value += 1;
    }
    playKeySound(true);
  }
  mismatchCount.value = typed.value.filter((item) => !item.correct).length;
  if (nextLength === chars.value.length && mismatchCount.value === 0) finishSession();
}

function onImeInput(event) {
  if (event.isComposing) return;
  applyImeValue(event.target.value);
}

function onCompositionEnd(event) {
  const value = event.target.value;
  const start = activeLine.value.start;
  nextTick(() => {
    if (activeLine.value.start === start) applyImeValue(value);
  });
}

function onImeKeydown(event) {
  if (event.key !== 'Backspace' || event.isComposing) return;
  const line = activeLine.value;
  const el = imeRef.value;
  if (!el || el.value || line.start === 0) return;
  event.preventDefault();
  typed.value = typed.value.slice(0, line.start - 1);
  mismatchCount.value = typed.value.filter((item) => !item.correct).length;
}

async function finishSession() {
  if (finished.value || !session.value) return;
  finished.value = true;
  stopTimer();
  elapsedMs.value = Math.max(300, performance.now() - startTs);
  playFinishSound();

  const correct = typed.value.filter((item) => item.correct).length;
  const usedSeconds = Math.max(0.5, elapsedMs.value / 1000);
  const accuracy = keystrokes.value
    ? Math.max(
        0,
        Math.min(100, Math.round(((keystrokes.value - errors.value) / keystrokes.value) * 1000) / 10)
      )
    : 100;

  currentResult.value = {
    wpm: Math.max(0, Math.min(400, Math.round(correct / 5 / (usedSeconds / 60)))),
    cpm: Math.max(0, Math.min(1200, Math.round(correct / (usedSeconds / 60)))),
    accuracy,
    durationMs: Math.round(elapsedMs.value),
    chars: typed.value.length,
    errors: errors.value,
  };
  resultOpen.value = true;
  focused.value = false;

  if (auth.isLoggedIn) {
    submitting.value = true;
    try {
      const data = await api('/results', {
        method: 'POST',
        body: {
          category: session.value.categoryId,
          levelId: session.value.level?.id,
          customTextId: session.value.customTextId,
          ...currentResult.value,
        },
      });
      extra.value = data;
    } catch (err) {
      toast(err.message || '成绩保存失败', 'error');
    } finally {
      submitting.value = false;
    }
  }
}

async function loadSession() {
  loading.value = true;
  loadError.value = '';
  session.value = null;
  resetEngine(false);
  try {
    if (isCustom.value) {
      const data = await api(`/texts/${route.params.id}`);
      const content = data.text.content;
      const cjk = (content.match(/[\u4e00-\u9fff]/g) || []).length;
      const isChinese = content.length > 0 && cjk / content.length > 0.12;
      const looksCode = /\n/.test(content) && /[{};=<>]|function |const |import /i.test(content);
      session.value = {
        title: data.text.title,
        description: '自定义文章 · 私人题库',
        categoryId: 'custom',
        category: { id: 'custom', name: '自定义文章', accent: '#f0b35a' },
        level: null,
        text: content,
        tokens: null,
        inputMode: isChinese ? 'ime' : 'ascii',
        metric: isChinese ? 'cpm' : 'wpm',
        variant: isChinese ? 'chinese' : looksCode ? 'code' : 'english',
        nextLevelId: null,
        customTextId: data.text.id,
      };
    } else {
      const data = await api(`/levels/${route.params.levelId}`);
      const level = data.level;
      if (data.category.id !== route.params.category) {
        router.replace(`/practice/${data.category.id}/${level.id}`);
        return;
      }
      session.value = {
        title: level.title,
        description: level.description,
        categoryId: data.category.id,
        category: data.category,
        level,
        text: level.text,
        tokens: level.tokens,
        inputMode: level.inputMode,
        metric: level.metric,
        variant:
          data.category.id === 'code'
            ? 'code'
            : data.category.id === 'chinese'
              ? 'chinese'
              : data.category.id === 'keys'
                ? 'keys'
                : 'english',
        nextLevelId: data.nextLevelId,
        customTextId: null,
        isRandom: Boolean(level.isRandom),
      };
    }
    loading.value = false;
    await nextTick();
    focusInput();
  } catch (err) {
    loadError.value = err.message || '加载关卡失败';
    loading.value = false;
  }
}

function restart() {
  if (session.value?.isRandom) {
    loadSession();
    return;
  }
  resetEngine(true);
}

function toggleSetting(key, label) {
  settings.toggle(key);
  toast(`${label}已${settings[key] ? '开启' : '关闭'}`, 'info', 1500);
  nextTick(focusInput);
}

function retry() {
  if (session.value?.isRandom) {
    loadSession();
    return;
  }
  resetEngine(true);
}

function goNext() {
  if (!session.value?.nextLevelId) return;
  router.push(`/practice/${session.value.categoryId}/${session.value.nextLevelId}`);
}

function closeResult() {
  resultOpen.value = false;
  router.push(backPath.value);
}

function goLeaderboard() {
  router.push({
    path: '/leaderboard',
    query: {
      category: session.value?.categoryId,
      levelId: session.value?.level?.id,
    },
  });
}

function goLogin() {
  router.push({ path: '/login', query: { redirect: route.fullPath } });
}

watch(() => route.fullPath, loadSession, { immediate: true });

onUnmounted(stopTimer);
</script>

<template>
  <main class="page practice-page">
    <div class="container">
      <div v-if="loading" class="page-loading"><span class="spinner"></span>正在准备练习…</div>

      <div v-else-if="loadError" class="empty">
        <span class="empty-icon"><AppIcon name="alert" :size="22" /></span>
        <h3>无法开始练习</h3>
        <p>{{ loadError }}</p>
        <router-link class="btn btn-primary" to="/practice">返回练习体系</router-link>
      </div>

      <template v-else-if="session">
        <div class="practice-nav">
          <router-link class="breadcrumb" :to="backPath">
            <AppIcon name="arrow-left" :size="14" />
            {{ isCustom ? '我的自定义文章' : '返回关卡列表' }}
          </router-link>
          <div class="tools">
            <button
              class="btn-icon"
              type="button"
              :class="{ 'is-active': settings.sound }"
              :title="settings.sound ? '关闭音效' : '开启音效'"
              @click="toggleSetting('sound', '音效')"
            >
              <AppIcon :name="settings.sound ? 'volume' : 'volume-off'" :size="17" />
            </button>
            <button
              class="btn-icon"
              type="button"
              :class="{ 'is-active': settings.showKeyboard }"
              title="显示 / 隐藏键盘"
              @click="toggleSetting('showKeyboard', '虚拟键盘')"
            >
              <AppIcon name="keyboard" :size="17" />
            </button>
            <button
              class="btn-icon"
              type="button"
              :class="{ 'is-active': settings.fingerHints }"
              title="开启 / 关闭指法提示"
              @click="toggleSetting('fingerHints', '指法提示')"
            >
              <AppIcon name="finger" :size="17" />
            </button>
            <button class="btn-icon" type="button" title="重新开始（Esc）" @click="restart">
              <AppIcon name="refresh" :size="17" />
            </button>
          </div>
        </div>

        <header class="practice-head">
          <div class="head-text">
            <div class="practice-meta">
              <span class="badge" :style="{ color: session.category.accent || 'var(--accent)' }">
                {{ session.category.name }}
              </span>
              <span v-if="session.level" class="badge">第 {{ session.level.index }} 关</span>
              <span v-if="difficultyLabel" class="badge">{{ difficultyLabel }}</span>
              <span v-if="session.isRandom" class="badge badge-accent">每次随机</span>
              <span class="badge">{{ isShuangpin ? '双拼编码直打' : isIme ? '输入法模式' : '键盘直打' }}</span>
            </div>
            <h1>{{ session.title }}</h1>
            <p>{{ session.description }}</p>
          </div>
          <div class="head-progress">
            <span class="percent">{{ Math.round(progress) }}<i>%</i></span>
            <span class="percent-label">完成进度</span>
          </div>
        </header>

        <div class="stat-row card">
          <div class="live-stat is-primary">
            <span class="live-label">速度</span>
            <div class="live-value">
              <b>{{ speedValue }}</b><i>{{ speedUnit }}</i>
            </div>
          </div>
          <div class="live-stat">
            <span class="live-label">正确率</span>
            <div class="live-value"><b>{{ liveAccuracy.toFixed(1) }}</b><i>%</i></div>
          </div>
          <div class="live-stat">
            <span class="live-label">输入字符</span>
            <div class="live-value"><b>{{ index }}</b><i>/ {{ chars.length }}</i></div>
          </div>
          <div class="live-stat">
            <span class="live-label">用时</span>
            <div class="live-value"><b>{{ formatTime(elapsedMs / 1000) }}</b></div>
          </div>
        </div>

        <div class="progress-track pbar">
          <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
        </div>

        <section
          class="stage card"
          :class="{ 'is-finished': finished, 'is-ime': isIme, 'is-shuangpin': isShuangpin }"
          @click="focusInput"
        >
          <div class="stage-top">
            <span class="stage-mode">
              <span class="pulse-dot" :class="{ active: started && !finished }"></span>
              {{ finished ? '练习完成' : started ? '专注输入中' : '等待输入' }}
            </span>
            <span class="stage-count">{{ index }} / {{ chars.length }}</span>
          </div>

          <div class="stage-body">
            <div v-if="isIme" ref="imeBoardRef" class="ime-board">
              <div
                v-for="(line, li) in imeLines"
                :key="line.start"
                class="ime-pair"
                :class="{ 'is-active': li === activeLineIndex }"
              >
                <div class="ime-line">
                  <div class="ime-line-text">
                    <span
                      v-for="(ch, ci) in line.chars"
                      :key="ci"
                      class="ime-char"
                      :class="imeCharClass(line, ci)"
                    >{{ ch === '\n' ? '↵' : imeLineChar(line, ci) }}</span>
                  </div>
                </div>
                <div v-if="li === activeLineIndex && !finished" class="ime-line is-input-row">
                  <div class="ime-entry-main">
                    <input
                      :ref="(el) => setImeInput(el, line.start)"
                      class="ime-input"
                      type="text"
                      placeholder="在此输入本行文字…"
                      autocomplete="off"
                      autocapitalize="off"
                      spellcheck="false"
                      @input="onImeInput"
                      @compositionend="onCompositionEnd"
                      @keydown="onImeKeydown"
                      @keydown.esc.prevent="restart"
                      @keydown.enter.prevent
                      @focus="focused = true"
                      @blur="focused = false"
                    />
                  </div>
                  <span v-if="activeLineWrong" class="ime-warn">
                    {{ activeLineWrong }} 处待修正
                  </span>
                </div>
              </div>
            </div>
            <div v-else-if="variant === 'english'" ref="engBoardRef" class="ime-board eng-board">
              <div
                v-for="(line, li) in engLines"
                :key="line.start"
                class="ime-pair"
                :class="{ 'is-active': li === engActiveLineIndex }"
              >
                <div class="ime-line">
                  <div class="eng-line-text">
                    <span
                      v-for="(ch, ci) in line.chars"
                      :key="ci"
                      class="ime-char"
                      :class="imeCharClass(line, ci)"
                    >{{ ch === '\n' ? '↵' : imeLineChar(line, ci) }}</span>
                  </div>
                </div>
                <div v-if="li === engActiveLineIndex && !finished" class="ime-line is-input-row">
                  <div class="ime-entry-main is-active">
                    <div class="eng-typed">
                      <span
                        v-for="(item, ti) in typedForLine(line)"
                        :key="ti"
                        class="ime-char"
                        :class="item.correct ? 'is-correct' : 'is-wrong'"
                      >{{ item.char }}</span>
                      <span class="eng-caret" aria-hidden="true"></span>
                      <span v-if="!typedForLine(line).length" class="eng-hint">
                        开始输入本行…
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <ShuangpinBoard
              v-else-if="isShuangpin"
              :tokens="session.tokens"
              :typed="typed"
              :index="index"
            />
            <TypingText
              v-else
              :text="session.text"
              :typed="typed"
              :index="index"
              :variant="variant"
            />
          </div>

          <textarea
            v-if="!isIme"
            ref="inputRef"
            class="hidden-input"
            aria-label="打字输入区"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            @keydown="onKeydown"
            @focus="focused = true"
            @blur="focused = false"
          ></textarea>

          <div v-if="!focused && !finished" class="focus-cover" @click.stop="focusInput">
            <span class="focus-pill"><AppIcon name="keyboard" :size="16" /> 点击继续输入</span>
          </div>

          <footer class="stage-foot">
            <span><kbd>Esc</kbd> 重新开始</span>
            <span><kbd>Backspace</kbd> 退格纠错</span>
            <span v-if="isShuangpin">编码间空格分隔 · 零声母 = 首字母 + 韵母键</span>
            <span v-else-if="isIme">中文输入 · 键盘提示已隐藏</span>
            <span v-else-if="variant === 'code'"><kbd>Enter</kbd> 换行</span>
            <span v-else>专注 · 准确 · 节奏</span>
          </footer>
        </section>

        <KeyBoard
          v-if="!isIme && settings.showKeyboard"
          class="practice-keyboard"
          :compact="variant === 'english'"
          :next-char="nextChar"
          :finger-hints="settings.fingerHints"
          :shuangpin-hints="isShuangpin"
        />

        <p class="practice-tip">
          <AppIcon name="info" :size="14" />
          速度只是结果，准确率才是习惯。保持手腕放松，眼睛看向下一组字符。
        </p>
      </template>
    </div>

    <ResultModal
      :open="resultOpen"
      :result="currentResult"
      :extra="extra"
      :loading="submitting"
      :is-logged-in="auth.isLoggedIn"
      :has-next="hasNext"
      :title="session?.title || ''"
      :category-name="session?.category?.name || ''"
      :metric="metric"
      @retry="retry"
      @next="goNext"
      @close="closeResult"
      @login="goLogin"
      @leaderboard="goLeaderboard"
    />
  </main>
</template>

<style scoped>
.practice-page {
  padding-bottom: 60px;
}

.practice-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
}

.tools {
  display: flex;
  gap: 6px;
}

.tools .btn-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
}

.practice-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 30px;
  margin-bottom: 22px;
}

.practice-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.practice-head h1 {
  font-family: var(--font-display);
  font-size: clamp(28px, 3.6vw, 38px);
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.2;
}

.practice-head p {
  margin-top: 7px;
  font-size: 12.5px;
  color: var(--muted);
}

.head-progress {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex: none;
}

.percent {
  font-family: var(--font-mono);
  font-size: 34px;
  font-weight: 700;
  line-height: 1;
  color: var(--accent);
}

.percent i {
  font-style: normal;
  font-size: 12px;
  color: var(--faint);
}

.percent-label {
  margin-top: 4px;
  font-size: 10px;
  color: var(--faint);
  letter-spacing: 0.06em;
}

.stat-row {
  display: grid;
  grid-template-columns: 1.25fr 1fr 1fr 1fr;
  padding: 0;
  overflow: hidden;
  margin-bottom: 10px;
}

.live-stat {
  padding: 16px 22px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-right: 1px solid var(--line);
}

.live-stat:last-child {
  border-right: 0;
}

.live-stat.is-primary {
  background: linear-gradient(120deg, rgba(240, 179, 90, 0.07), transparent 70%);
}

.live-label {
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--faint);
  text-transform: uppercase;
}

.live-value {
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.live-value b {
  font-family: var(--font-mono);
  font-size: 24px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--text);
}

.live-value i {
  font-style: normal;
  font-size: 10px;
  color: var(--faint);
}

.live-stat.is-primary .live-value b {
  color: var(--accent);
}

.pbar {
  height: 3px;
  margin-bottom: 20px;
  background: var(--line);
}

.stage {
  position: relative;
  padding: 0;
  overflow: hidden;
  margin-bottom: 16px;
  background:
    radial-gradient(700px 240px at 50% -10%, rgba(240, 179, 90, 0.045), transparent 65%),
    var(--surface);
}

.stage-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 26px;
  border-bottom: 1px solid var(--line);
  font-size: 10.5px;
  color: var(--faint);
  letter-spacing: 0.08em;
}

.stage-mode {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--faint);
}

.pulse-dot.active {
  background: var(--mint);
  box-shadow: 0 0 10px rgba(99, 216, 182, 0.7);
  animation: pulseSoft 1.6s ease-in-out infinite;
}

.stage-count {
  font-family: var(--font-mono);
}

.stage-body {
  padding: 24px 30px 10px;
  min-height: 210px;
  cursor: text;
}

.stage.is-ime .stage-body {
  padding-bottom: 4px;
  min-height: 150px;
}

.hidden-input {
  position: absolute;
  top: 50%;
  left: 0;
  width: 1px;
  height: 1px;
  opacity: 0;
  border: 0;
  padding: 0;
  resize: none;
  overflow: hidden;
}

.ime-board {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 8px;
  padding: 2px 0;
  overflow-y: auto;
  scrollbar-width: none;
}

.ime-board::-webkit-scrollbar {
  display: none;
}

.ime-pair {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 10px;
  border-radius: 10px;
  transition: background 0.2s var(--ease);
}

.ime-pair:not(.is-active) {
  padding: 2px 10px;
}

.ime-pair.is-active {
  background: var(--surface-2);
}

.ime-line {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.ime-line.is-input-row {
  align-items: center;
  margin-top: 2px;
}

.ime-line-text {
  flex: 1;
  min-width: 0;
  font-family: var(--font-sans);
  font-size: clamp(20px, 2.2vw, 28px);
  line-height: 1.55;
  letter-spacing: 0.09em;
  word-break: break-all;
  color: var(--typing-pending);
}

.ime-char {
  border-radius: 3px;
  transition: color 0.1s ease;
  color: var(--typing-pending);
}

.ime-char.is-pending {
  color: var(--typing-pending);
}

.ime-char.is-correct {
  color: var(--typing-correct);
}

.ime-char.is-wrong {
  color: var(--coral);
  background: var(--coral-soft);
  text-decoration: underline;
  text-decoration-color: var(--coral);
  text-underline-offset: 4px;
}

.ime-char.is-current {
  color: var(--accent-strong);
  background: var(--accent-soft);
  box-shadow: inset 0 -2px 0 var(--accent);
  animation: imeCaretPulse 1.2s ease-in-out infinite;
}

@keyframes imeCaretPulse {
  0%,
  100% {
    box-shadow: inset 0 -2px 0 rgba(240, 179, 90, 0.85);
  }

  50% {
    box-shadow: inset 0 -2px 0 rgba(240, 179, 90, 0.3);
  }
}

.ime-entry-main {
  flex: 1;
  min-width: 0;
  border-bottom: 2px solid var(--line-strong);
  transition: border-color 0.2s var(--ease);
}

.ime-entry-main:focus-within {
  border-color: var(--accent);
}

.ime-warn {
  flex: none;
  font-size: 10.5px;
  color: var(--coral);
}

.ime-input {
  width: 100%;
  border: 0;
  background: transparent;
  outline: none;
  font-family: var(--font-sans);
  font-size: clamp(20px, 2.2vw, 28px);
  line-height: 1.55;
  letter-spacing: 0.09em;
  color: var(--text);
  padding: 2px 0 4px;
}

.ime-input::placeholder {
  color: var(--faint);
  font-family: var(--font-sans);
  font-size: 0.62em;
  letter-spacing: 0.04em;
}

.eng-board .eng-line-text,
.eng-board .eng-typed {
  flex: 1;
  min-width: 0;
  font-family: var(--font-mono);
  font-size: clamp(17px, 1.6vw, 21px);
  line-height: 1.8;
  letter-spacing: 0.015em;
  color: var(--typing-pending);
  white-space: pre-wrap;
  word-break: normal;
  overflow-wrap: break-word;
}

.eng-board .eng-typed {
  color: var(--text);
  padding: 2px 0 4px;
}

.eng-board .ime-pair {
  padding: 2px 8px;
  gap: 1px;
}

.eng-board .ime-line.is-input-row {
  margin-top: 0;
}

.eng-caret {
  display: inline-block;
  width: 2px;
  height: 1.05em;
  margin-left: 1px;
  background: var(--accent);
  vertical-align: -0.12em;
  animation: engCaretBlink 1.05s steps(1) infinite;
}

@keyframes engCaretBlink {
  0%,
  45% {
    opacity: 1;
  }

  50%,
  100% {
    opacity: 0;
  }
}

.eng-hint {
  margin-left: 6px;
  font-family: var(--font-sans);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--faint);
}

.ime-entry-main.is-active {
  border-color: var(--accent);
}

.focus-cover {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--overlay-soft);
  backdrop-filter: blur(3px);
  cursor: text;
  z-index: 3;
}

.focus-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 999px;
  border: 1px solid rgba(240, 179, 90, 0.35);
  background: var(--surface-2);
  color: var(--accent);
  font-size: 12px;
  box-shadow: var(--shadow-card);
}

.stage-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  padding: 14px 26px 16px;
  border-top: 1px solid var(--line);
  font-size: 10.5px;
  color: var(--faint);
}

.stage-foot kbd {
  font-family: var(--font-mono);
  font-size: 9px;
  padding: 2px 5px;
  border-radius: 4px;
  border: 1px solid var(--line-strong);
  background: var(--surface-2);
  color: var(--muted);
  margin-right: 4px;
}

.practice-keyboard {
  margin-bottom: 16px;
}

.practice-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  font-size: 11px;
  color: var(--faint);
  padding: 8px 0;
}

@media (max-width: 820px) {
  .practice-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }
  .head-progress {
    flex-direction: row;
    align-items: baseline;
    gap: 8px;
  }
  .percent {
    font-size: 24px;
  }
  .stat-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .live-stat:nth-child(2) {
    border-right: 0;
  }
  .live-stat:nth-child(1),
  .live-stat:nth-child(2) {
    border-bottom: 1px solid var(--line);
  }
  .stage-body {
    padding: 20px 20px 8px;
    min-height: 170px;
  }
  .stage-top {
    padding: 13px 20px;
  }
  .stage-foot {
    padding: 12px 20px 14px;
  }
}

@media (max-width: 560px) {
  .tools .btn-icon {
    width: 32px;
    height: 32px;
  }
}

/* =====================================================
   桌面专注布局：单个关卡完整落在一屏内，不出现页面滚轮
   ===================================================== */
@media (min-width: 821px) and (min-height: 641px) {
  .practice-page {
    height: 100vh;
    height: 100dvh;
    min-height: 0;
    padding: calc(var(--nav-height) + 14px) 0 14px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .practice-page > .container {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .practice-nav {
    flex: none;
    margin-bottom: 10px;
  }

  .practice-head {
    flex: none;
    align-items: center;
    margin-bottom: 12px;
  }

  .practice-meta {
    margin-bottom: 5px;
  }

  .practice-head h1 {
    font-size: clamp(22px, 2.4vw, 28px);
    line-height: 1.15;
  }

  .practice-head p {
    margin-top: 2px;
    font-size: 11.5px;
    line-height: 1.5;
    max-width: 760px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .percent {
    font-size: 24px;
  }

  .percent-label {
    margin-top: 1px;
    font-size: 9px;
  }

  .stat-row {
    flex: none;
    margin-bottom: 8px;
  }

  .live-stat {
    padding: 9px 18px;
    gap: 2px;
  }

  .live-value b {
    font-size: 20px;
  }

  .live-label {
    font-size: 9px;
  }

  .pbar {
    flex: none;
    margin-bottom: 10px;
  }

  .stage {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    margin-bottom: 10px;
  }

  .stage-top {
    flex: none;
    padding: 10px 22px;
  }

  .stage-body {
    flex: 1;
    min-height: 0;
    padding: 12px 24px 6px;
    overflow: hidden;
  }

  .stage-body :deep(.typing-flow) {
    height: 100%;
    max-height: none;
    scrollbar-width: none;
  }

  .stage-body :deep(.typing-flow)::-webkit-scrollbar {
    display: none;
  }

  .stage.is-shuangpin .stage-body {
    padding: 6px 24px 4px;
    overflow-y: auto;
  }

  .stage-foot {
    flex: none;
    padding: 8px 22px 10px;
    gap: 4px 18px;
  }

  .practice-keyboard {
    flex: none;
    margin-bottom: 0;
  }

  .practice-keyboard :deep(.keyboard) {
    padding: 10px 14px 8px;
    border-radius: 16px;
  }

  .practice-keyboard :deep(.kb-head) {
    padding: 0 2px 8px;
  }

  .practice-keyboard :deep(.key) {
    height: 42px;
    border-radius: 9px;
    font-size: 12.5px;
  }

  .practice-keyboard :deep(.kb-rows),
  .practice-keyboard :deep(.kb-row) {
    gap: 4px;
  }

  .practice-keyboard :deep(.finger-legend) {
    margin-top: 6px;
    padding-top: 6px;
    gap: 4px 12px;
    font-size: 9.5px;
  }

  .practice-keyboard :deep(.key-map) {
    font-size: 12px;
  }

  .practice-tip {
    display: none;
  }
}

@media (min-width: 1280px) and (min-height: 641px) {
  .stage.is-shuangpin .stage-body {
    display: flex;
    align-items: center;
  }
}

@media (min-width: 821px) and (min-height: 641px) and (max-height: 800px) {
  .practice-page {
    padding-top: calc(var(--nav-height) + 8px);
    padding-bottom: 8px;
  }

  .practice-nav {
    margin-bottom: 6px;
  }

  .practice-head {
    margin-bottom: 8px;
  }

  .practice-head h1 {
    font-size: 21px;
  }

  .practice-head p {
    display: none;
  }

  .practice-meta {
    margin-bottom: 3px;
  }

  .practice-meta .badge {
    height: 21px;
    font-size: 10.5px;
  }

  .stat-row {
    margin-bottom: 6px;
  }

  .live-stat {
    padding: 7px 16px;
  }

  .live-value b {
    font-size: 18px;
  }

  .pbar {
    margin-bottom: 8px;
  }

  .stage-top {
    padding: 8px 20px;
  }

  .stage-body {
    padding: 8px 20px 4px;
  }

  .stage.is-shuangpin .stage-body {
    padding-top: 4px;
    padding-bottom: 2px;
  }

  .stage-foot {
    padding: 6px 20px 8px;
  }

  .stage-body :deep(.typing-flow.is-english),
  .stage-body :deep(.typing-flow.is-keys) {
    font-size: 21px;
    line-height: 1.9;
  }

  .stage-body :deep(.typing-flow.is-chinese) {
    font-size: 24px;
    line-height: 1.85;
  }

  .stage-body :deep(.typing-flow.is-code) {
    font-size: 15.5px;
    line-height: 1.8;
  }

  .practice-keyboard :deep(.keyboard) {
    padding: 8px 12px 6px;
  }

  .practice-keyboard :deep(.key) {
    height: 38px;
    border-radius: 7px;
    font-size: 11px;
  }

  .practice-keyboard :deep(.key-map) {
    font-size: 12px;
  }

  .practice-keyboard :deep(.finger-legend) {
    display: none;
  }
}

/* 低高度窗口：进一步压缩页头，保证键盘映射可读且内容不被遮挡 */
@media (min-width: 821px) and (min-height: 641px) and (max-height: 720px) {
  .practice-page {
    padding-top: calc(var(--nav-height) + 6px);
    padding-bottom: 6px;
  }

  .practice-nav {
    margin-bottom: 4px;
  }

  .practice-meta {
    display: none;
  }

  .practice-head {
    margin-bottom: 4px;
  }

  .practice-head h1 {
    font-size: 19px;
  }

  .percent {
    font-size: 20px;
  }

  .percent-label {
    font-size: 8px;
  }

  .stat-row {
    margin-bottom: 4px;
  }

  .live-stat {
    padding: 4px 14px;
  }

  .live-value b {
    font-size: 16px;
  }

  .live-label {
    font-size: 8px;
  }

  .pbar {
    margin-bottom: 4px;
  }

  .stage {
    margin-bottom: 4px;
  }

  .stage-top {
    padding: 5px 16px;
    font-size: 10px;
  }

  .stage-foot {
    padding: 4px 16px 6px;
    font-size: 9.5px;
    gap: 3px 10px;
  }

  .stage.is-shuangpin .stage-body {
    padding: 4px 16px 2px;
  }

  .practice-keyboard :deep(.keyboard) {
    padding: 6px 10px 4px;
  }

  .practice-keyboard :deep(.kb-head) {
    padding-bottom: 5px;
  }

  .practice-keyboard :deep(.key) {
    height: 37px;
    border-radius: 7px;
    font-size: 10.5px;
  }

  .practice-keyboard :deep(.key-map) {
    font-size: 12px;
  }

  .practice-keyboard :deep(.kb-rows),
  .practice-keyboard :deep(.kb-row) {
    gap: 3px;
  }
}

/* 英文逐行模式使用紧凑键盘，给提示/输入行留出高度 */
.practice-keyboard.is-compact :deep(.key) {
  height: 30px;
  border-radius: 6px;
  font-size: 11px;
}
</style>
