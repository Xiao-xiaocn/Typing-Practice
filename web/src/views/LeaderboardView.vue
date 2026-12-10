<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppIcon from '../components/AppIcon.vue';
import { api } from '../api';
import { FALLBACK_CATEGORIES } from '../lib/constants';
import { useAuthStore } from '../stores/auth';
import { CATEGORY_LABELS, formatDate } from '../lib/format';

const auth = useAuthStore();
const route = useRoute();

const categories = ref(FALLBACK_CATEGORIES.filter((item) => item.id !== 'custom'));
const initialCategory = String(route.query.category || '');
const activeCategory = ref(
  categories.value.some((item) => item.id === initialCategory) ? initialCategory : 'keys'
);
let pendingLevelId = String(route.query.levelId || '');
const levels = ref([]);
const selectedLevel = ref('');
const period = ref('all');
const mode = ref('level');

const board = ref([]);
const metric = ref('wpm');
const boardLoading = ref(false);
const weekly = ref([]);
const weeklyLoading = ref(false);

const activeLevel = computed(() => levels.value.find((item) => item.id === selectedLevel.value) || null);
const unit = computed(() => (metric.value === 'cpm' ? '字/分' : 'WPM'));

async function loadLevels() {
  try {
    const data = await api(`/categories/${activeCategory.value}`);
    levels.value = data.levels || [];
    const wanted =
      levels.value.find((level) => level.id === pendingLevelId) || levels.value[0] || null;
    pendingLevelId = '';
    selectedLevel.value = wanted?.id || '';
    if (selectedLevel.value) await loadBoard();
  } catch {
    levels.value = [];
    selectedLevel.value = '';
    board.value = [];
  }
}

async function loadBoard() {
  if (!selectedLevel.value) return;
  boardLoading.value = true;
  try {
    const data = await api(
      `/leaderboard?levelId=${encodeURIComponent(selectedLevel.value)}&period=${period.value}`
    );
    board.value = data.board || [];
    metric.value = data.metric || 'wpm';
  } catch {
    board.value = [];
  } finally {
    boardLoading.value = false;
  }
}

async function loadWeekly() {
  if (weekly.value.length) return;
  weeklyLoading.value = true;
  try {
    const data = await api('/leaderboard/weekly');
    weekly.value = data.board || [];
  } catch {
    weekly.value = [];
  } finally {
    weeklyLoading.value = false;
  }
}

onMounted(async () => {
  await loadLevels();
  loadWeekly();
});

watch(activeCategory, loadLevels);
watch(period, () => {
  if (selectedLevel.value) loadBoard();
});
watch(mode, (value) => {
  if (value === 'weekly') loadWeekly();
});

function onLevelChange() {
  if (selectedLevel.value) loadBoard();
}

function switchMode(value) {
  mode.value = value;
}

function categoryName(id) {
  return CATEGORY_LABELS[id] || id;
}
</script>

<template>
  <main class="page">
    <div class="container">
      <header class="page-head">
        <div>
          <span class="eyebrow">Leaderboard</span>
          <h1>排行榜</h1>
          <p>每个关卡取每位练习者的最佳成绩。速度与准确率同样重要，先稳，再快。</p>
        </div>
        <div class="seg">
          <button type="button" :class="{ 'is-active': mode === 'level' }" @click="switchMode('level')">关卡榜</button>
          <button type="button" :class="{ 'is-active': mode === 'weekly' }" @click="switchMode('weekly')">本周总榜</button>
        </div>
      </header>

      <template v-if="mode === 'level'">
        <div class="board-layout">
          <aside class="filter-card card">
            <div class="filter-block">
              <span class="filter-label">练习体系</span>
              <div class="cat-list">
                <button
                  v-for="cat in categories"
                  :key="cat.id"
                  type="button"
                  class="cat-btn"
                  :class="{ 'is-active': activeCategory === cat.id }"
                  :style="{ '--cat': cat.accent }"
                  @click="activeCategory = cat.id"
                >
                  <span class="cat-dot"></span>
                  {{ cat.name }}
                </button>
              </div>
            </div>

            <div class="filter-block">
              <span class="filter-label">选择关卡</span>
              <select v-model="selectedLevel" class="select" @change="onLevelChange">
                <option v-for="level in levels" :key="level.id" :value="level.id">
                  {{ String(level.index).padStart(2, '0') }} · {{ level.title }}
                </option>
              </select>
            </div>

            <div class="filter-block">
              <span class="filter-label">统计周期</span>
              <div class="seg period-seg">
                <button type="button" :class="{ 'is-active': period === 'all' }" @click="period = 'all'">全部</button>
                <button type="button" :class="{ 'is-active': period === 'week' }" @click="period = 'week'">本周</button>
              </div>
            </div>

            <div v-if="!auth.isLoggedIn" class="join-note">
              <AppIcon name="spark" :size="16" />
              <p>登录后完成练习，你的最佳成绩会自动出现在这里。</p>
              <router-link class="btn btn-primary btn-sm" to="/login">登录上榜</router-link>
            </div>
          </aside>

          <section class="board-card card">
            <div class="board-head">
              <div>
                <span class="board-cat">{{ categoryName(activeCategory) }}</span>
                <h2>{{ activeLevel?.title || '请选择关卡' }}</h2>
              </div>
              <span class="badge badge-accent">{{ unit }} 排名</span>
            </div>

            <div v-if="boardLoading" class="page-loading board-loading"><span class="spinner"></span>加载中…</div>

            <div v-else-if="board.length" class="board-list">
              <div class="board-row board-row-head">
                <span>排名</span>
                <span>练习者</span>
                <span>成绩</span>
                <span>正确率</span>
                <span>达成时间</span>
              </div>
              <div
                v-for="row in board"
                :key="row.userId"
                class="board-row"
                :class="{ 'is-top': row.rank <= 3 }"
              >
                <span class="rank" :class="`rank-${row.rank}`">
                  <AppIcon v-if="row.rank === 1" name="crown" :size="16" />
                  <template v-else>{{ String(row.rank).padStart(2, '0') }}</template>
                </span>
                <span class="user-cell">
                  <img v-if="row.avatarUrl" class="avatar" :src="row.avatarUrl" alt="" />
                  <span v-else class="avatar avatar-fallback">{{ row.username.slice(0, 1) }}</span>
                  <span class="user-name">{{ row.username }}</span>
                </span>
                <span class="score-cell">
                  {{ row.score }}<small>{{ unit }}</small>
                </span>
                <span class="acc-cell">{{ Number(row.accuracy).toFixed(1) }}%</span>
                <span class="date-cell">{{ formatDate(row.createdAt) }}</span>
              </div>
            </div>

            <div v-else class="empty board-empty">
              <span class="empty-icon"><AppIcon name="trophy" :size="22" /></span>
              <h3>还没有成绩</h3>
              <p>成为第一个在这个关卡留下记录的人。</p>
              <router-link v-if="activeCategory" class="btn btn-primary" :to="`/practice/${activeCategory}/${selectedLevel}`">
                开始挑战
              </router-link>
            </div>
          </section>
        </div>
      </template>

      <template v-else>
        <div class="weekly-hero card">
          <div class="weekly-copy">
            <span class="eyebrow" style="color: var(--mint)">Last 7 Days</span>
            <h2 class="display">本周总榜</h2>
            <p>统计最近 7 天内所有关卡的最佳 WPM，每位练习者只保留一次最高成绩。保持稳定，比偶尔爆发更难。</p>
          </div>
          <div class="weekly-icon"><AppIcon name="flame" :size="34" /></div>
        </div>

        <div class="board-card card weekly-board">
          <div v-if="weeklyLoading" class="page-loading board-loading"><span class="spinner"></span>加载中…</div>
          <div v-else-if="weekly.length" class="board-list">
            <div class="board-row weekly-row board-row-head">
              <span>排名</span>
              <span>练习者</span>
              <span>最佳速度</span>
              <span>练习次数</span>
              <span>累计字符</span>
            </div>
            <div
              v-for="row in weekly"
              :key="row.userId"
              class="board-row weekly-row"
              :class="{ 'is-top': row.rank <= 3 }"
            >
              <span class="rank" :class="`rank-${row.rank}`">
                <AppIcon v-if="row.rank === 1" name="crown" :size="16" />
                <template v-else>{{ String(row.rank).padStart(2, '0') }}</template>
              </span>
              <span class="user-cell">
                <img v-if="row.avatarUrl" class="avatar" :src="row.avatarUrl" alt="" />
                <span v-else class="avatar avatar-fallback">{{ row.username.slice(0, 1) }}</span>
                <span class="user-name">{{ row.username }}</span>
              </span>
              <span class="score-cell">{{ row.score }}<small>WPM</small></span>
              <span class="acc-cell">{{ row.sessions }} 次</span>
              <span class="date-cell">{{ row.chars }} 字</span>
            </div>
          </div>
          <div v-else class="empty board-empty">
            <span class="empty-icon"><AppIcon name="flame" :size="22" /></span>
            <h3>本周还没有练习记录</h3>
            <p>完成任意关卡即可登上本周总榜。</p>
            <router-link class="btn btn-primary" to="/practice">去练习</router-link>
          </div>
        </div>
      </template>
    </div>
  </main>
</template>

<style scoped>
.board-layout {
  display: grid;
  grid-template-columns: 268px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.filter-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  position: sticky;
  top: calc(var(--nav-height) + 20px);
}

.filter-label {
  display: block;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--faint);
  margin-bottom: 10px;
}

.cat-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.cat-btn {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 36px;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font-size: 12.5px;
  text-align: left;
  transition: all 0.18s ease;
}

.cat-btn:hover {
  background: var(--hover-bg);
  color: var(--text-soft);
}

.cat-btn.is-active {
  background: var(--surface-2);
  color: var(--text);
}

.cat-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--cat);
  opacity: 0.6;
}

.cat-btn.is-active .cat-dot {
  opacity: 1;
  box-shadow: 0 0 8px var(--cat);
}

.period-seg {
  width: 100%;
}

.period-seg button {
  flex: 1;
}

.join-note {
  padding: 16px;
  border-radius: var(--radius);
  background: var(--accent-soft);
  border: 1px solid rgba(240, 179, 90, 0.2);
  color: var(--accent);
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}

.join-note p {
  font-size: 11.5px;
  line-height: 1.7;
  color: var(--text-soft);
}

.board-card {
  padding: 26px;
}

.board-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
}

.board-cat {
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--faint);
}

.board-head h2 {
  margin-top: 5px;
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
}

.board-loading {
  padding: 80px 0;
}

.board-list {
  display: flex;
  flex-direction: column;
}

.board-row {
  display: grid;
  grid-template-columns: 64px minmax(0, 1.4fr) 120px 100px 100px;
  align-items: center;
  gap: 12px;
  padding: 13px 10px;
  border-bottom: 1px solid var(--line);
  font-size: 12.5px;
  color: var(--text-soft);
}

.board-row:last-child {
  border-bottom: 0;
}

.board-row-head {
  padding: 12px 10px;
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--faint);
  border-bottom: 1px solid var(--line);
}

.board-row.is-top {
  background: var(--soft-bg);
}

.rank {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--faint);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.rank-1 { color: var(--accent); }
.rank-2 { color: var(--text-soft); }
.rank-3 { color: #c08a5f; }

.user-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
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
  background: var(--surface-3);
  border: 1px solid var(--line);
  color: var(--text-soft);
  font-size: 11px;
  font-weight: 600;
}

.user-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.score-cell {
  font-family: var(--font-mono);
  font-size: 15px;
  color: var(--accent);
}

.score-cell small {
  font-size: 9px;
  color: var(--faint);
  margin-left: 4px;
  font-family: var(--font-sans);
}

.acc-cell,
.date-cell {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
}

.board-empty {
  border: 0;
  padding: 70px 20px;
}

.weekly-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  padding: 36px;
  margin-bottom: 16px;
  background:
    radial-gradient(500px 260px at 85% 0%, var(--mint-soft), transparent 70%),
    var(--surface);
}

.weekly-copy h2 {
  margin-top: 10px;
  font-size: 34px;
}

.weekly-copy p {
  margin-top: 10px;
  max-width: 560px;
  font-size: 12.5px;
  line-height: 1.8;
  color: var(--muted);
}

.weekly-icon {
  width: 78px;
  height: 78px;
  border-radius: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--mint-soft);
  border: 1px solid rgba(99, 216, 182, 0.22);
  color: var(--mint);
  flex: none;
}

.weekly-board {
  padding-top: 10px;
}

.weekly-row {
  grid-template-columns: 64px minmax(0, 1.6fr) 120px 100px 100px;
}

@media (max-width: 960px) {
  .board-layout {
    grid-template-columns: 1fr;
  }
  .filter-card {
    position: static;
  }
  .cat-list {
    flex-direction: row;
    flex-wrap: wrap;
  }
  .cat-btn {
    padding: 0 12px;
    background: var(--soft-bg);
    border: 1px solid var(--line);
  }
}

@media (max-width: 720px) {
  .board-card {
    padding: 18px;
  }
  .board-row {
    grid-template-columns: 40px minmax(0, 1fr) 90px;
  }
  .board-row > :nth-child(4),
  .board-row > :nth-child(5) {
    display: none;
  }
  .weekly-row {
    grid-template-columns: 40px minmax(0, 1fr) 90px;
  }
  .weekly-hero {
    padding: 24px;
  }
  .weekly-icon {
    display: none;
  }
}
</style>
