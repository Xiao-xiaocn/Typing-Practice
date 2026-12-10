<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppIcon from '../components/AppIcon.vue';
import { api } from '../api';
import { useAuthStore } from '../stores/auth';
import { useSettingsStore } from '../stores/settings';
import { toast } from '../lib/toast';
import { CATEGORY_LABELS, formatDate, formatNumber } from '../lib/format';
import { CATEGORY_BY_ID } from '../lib/constants';

const auth = useAuthStore();
const settings = useSettingsStore();
const router = useRouter();

const loading = ref(true);
const overview = ref(null);
const daily = ref([]);
const categoryStats = ref([]);
const history = ref([]);

const maxDaily = computed(() => Math.max(1, ...daily.value.map((day) => day.count)));
const maxCategory = computed(() => Math.max(1, ...categoryStats.value.map((item) => item.sessions)));

const joinedAt = computed(() =>
  auth.user?.createdAt ? formatDate(auth.user.createdAt) : '—'
);

const themeOptions = [
  { value: 'system', label: '跟随系统', icon: 'monitor' },
  { value: 'light', label: '浅色', icon: 'sun' },
  { value: 'dark', label: '深色', icon: 'moon' },
];

function meta(categoryId) {
  return (
    CATEGORY_BY_ID[categoryId] || {
      name: CATEGORY_LABELS[categoryId] || categoryId,
      accent: 'var(--muted)',
    }
  );
}

function categoryScore(item) {
  return item.category === 'chinese' ? `${item.avgCpm} 字/分` : `${item.avgWpm} WPM`;
}

async function load() {
  loading.value = true;
  try {
    const [statsData, historyData] = await Promise.all([
      api('/results/stats/me'),
      api('/results/me?limit=10'),
    ]);
    overview.value = statsData.overview;
    daily.value = statsData.daily || [];
    categoryStats.value = statsData.categories || [];
    history.value = historyData.results || [];
  } catch (err) {
    toast(err.message || '加载个人数据失败', 'error');
  } finally {
    loading.value = false;
  }
}

function toggleSetting(key, label) {
  settings.toggle(key);
  const value = settings[key];
  toast(`${label}已${value ? '开启' : '关闭'}`, 'info', 1600);
}

function chooseTheme(option) {
  settings.setTheme(option.value);
  toast(`外观已切换为「${option.label}」`, 'info', 1600);
}

function logout() {
  auth.logout();
  toast('已退出登录', 'info');
  router.push('/login');
}

onMounted(load);
</script>

<template>
  <main class="page">
    <div class="container">
      <div v-if="loading" class="page-loading"><span class="spinner"></span>正在整理你的练习数据…</div>

      <template v-else>
        <header class="profile-head card">
          <div class="profile-main">
            <img v-if="auth.user?.avatarUrl" class="big-avatar" :src="auth.user.avatarUrl" alt="" />
            <span v-else class="big-avatar big-avatar-fallback">{{ auth.displayName.slice(0, 1) }}</span>
            <div class="profile-info">
              <div class="name-row">
                <h1 class="display">{{ auth.displayName }}</h1>
                <span v-if="auth.isAdmin" class="badge badge-accent"><AppIcon name="shield" :size="11" /> 管理员</span>
                <span v-else class="badge">练习者</span>
              </div>
              <p class="profile-email">{{ auth.user?.email }}</p>
              <p class="profile-join">加入于 {{ joinedAt }} · {{ auth.user?.provider === 'github' ? 'GitHub 账号' : '邮箱账号' }}</p>
            </div>
          </div>
          <div class="profile-actions">
            <router-link class="btn btn-soft btn-sm" to="/plans">
              <AppIcon name="calendar" :size="14" /> 练习计划
            </router-link>
            <router-link class="btn btn-soft btn-sm" to="/custom">
              <AppIcon name="upload" :size="14" /> 自定义文章
            </router-link>
            <button class="btn btn-ghost btn-sm" type="button" @click="logout">退出登录</button>
          </div>
        </header>

        <div class="stat-grid">
          <div class="stat-card card">
            <span class="stat-icon"><AppIcon name="target" :size="18" /></span>
            <span class="stat-value">{{ overview?.sessions || 0 }}</span>
            <span class="stat-label">累计练习次数</span>
          </div>
          <div class="stat-card card">
            <span class="stat-icon accent"><AppIcon name="chart" :size="18" /></span>
            <span class="stat-value">{{ overview?.bestWpm || 0 }}<i>WPM</i></span>
            <span class="stat-label">最佳英文速度</span>
          </div>
          <div class="stat-card card">
            <span class="stat-icon mint"><AppIcon name="check" :size="18" /></span>
            <span class="stat-value">{{ overview?.avgAccuracy || 0 }}<i>%</i></span>
            <span class="stat-label">平均正确率</span>
          </div>
          <div class="stat-card card">
            <span class="stat-icon violet"><AppIcon name="key" :size="18" /></span>
            <span class="stat-value">{{ formatNumber(overview?.totalChars || 0) }}</span>
            <span class="stat-label">累计输入字符</span>
          </div>
        </div>

        <div class="profile-grid">
          <div class="left-col">
            <section class="card activity-card">
              <div class="card-head">
                <div>
                  <h2>练习活跃度</h2>
                  <p>最近 14 天的练习次数</p>
                </div>
                <span class="badge">{{ overview?.totalMinutes || 0 }} 分钟累计</span>
              </div>
              <div class="chart">
                <div v-for="day in daily" :key="day.date" class="chart-col" :title="`${day.date} · ${day.count} 次练习 · ${day.chars} 字`">
                  <span class="bar-wrap">
                    <span
                      class="bar"
                      :class="{ 'is-empty': day.count === 0 }"
                      :style="{ height: `${Math.max(4, (day.count / maxDaily) * 100)}%` }"
                    ></span>
                  </span>
                  <span class="bar-label">{{ day.label }}</span>
                </div>
              </div>
              <div v-if="!overview?.sessions" class="chart-hint">
                还没有练习记录，完成一次练习后这里会亮起来。
                <router-link to="/practice">去练习 →</router-link>
              </div>
            </section>

            <section class="card history-card">
              <div class="card-head">
                <div>
                  <h2>最近练习</h2>
                  <p>最新 10 次练习记录</p>
                </div>
                <router-link v-if="history.length" class="head-link" to="/leaderboard">排行榜 →</router-link>
              </div>

              <div v-if="history.length" class="history-list">
                <div class="history-row history-row-head">
                  <span>关卡 / 文章</span>
                  <span>类型</span>
                  <span>速度</span>
                  <span>正确率</span>
                  <span>时间</span>
                </div>
                <div v-for="item in history" :key="item.id" class="history-row">
                  <span class="h-title">{{ item.title }}</span>
                  <span>
                    <span class="badge" :style="{ color: meta(item.category).accent }">{{ meta(item.category).name }}</span>
                  </span>
                  <span class="h-score">
                    {{ item.category === 'chinese' ? item.cpm : item.wpm }}
                    <small>{{ item.category === 'chinese' ? '字/分' : 'WPM' }}</small>
                  </span>
                  <span class="h-acc">{{ Number(item.accuracy).toFixed(1) }}%</span>
                  <span class="h-date">{{ formatDate(item.createdAt, true) }}</span>
                </div>
              </div>
              <div v-else class="empty history-empty">
                <span class="empty-icon"><AppIcon name="clock" :size="22" /></span>
                <h3>暂无练习记录</h3>
                <p>选择一个关卡开始，你的成绩会出现在这里。</p>
                <router-link class="btn btn-primary" to="/practice">开始第一次练习</router-link>
              </div>
            </section>
          </div>

          <div class="right-col">
            <section class="card side-card">
              <div class="card-head">
                <div>
                  <h2>练习分布</h2>
                  <p>各体系的练习次数</p>
                </div>
              </div>
              <div v-if="categoryStats.length" class="cat-stats">
                <div v-for="item in categoryStats" :key="item.category" class="cat-stat">
                  <div class="cat-stat-top">
                    <span class="cat-name">
                      <i :style="{ background: meta(item.category).accent }"></i>
                      {{ meta(item.category).name }}
                    </span>
                    <span class="cat-meta">{{ item.sessions }} 次 · {{ categoryScore(item) }}</span>
                  </div>
                  <div class="progress-track">
                    <div
                      class="progress-fill"
                      :style="{
                        width: `${Math.max(6, (item.sessions / maxCategory) * 100)}%`,
                        background: meta(item.category).accent,
                      }"
                    ></div>
                  </div>
                  <span class="cat-acc">平均正确率 {{ item.avgAccuracy }}%</span>
                </div>
              </div>
              <div v-else class="side-empty">完成练习后，这里会显示你的体系偏好。</div>
            </section>

            <section class="card side-card">
              <div class="card-head">
                <div>
                  <h2>练习偏好</h2>
                  <p>设置会自动保存</p>
                </div>
              </div>
              <span class="theme-label">外观主题</span>
              <div class="theme-options">
                <button
                  v-for="option in themeOptions"
                  :key="option.value"
                  class="theme-option"
                  :class="{ 'is-active': settings.theme === option.value }"
                  type="button"
                  @click="chooseTheme(option)"
                >
                  <AppIcon :name="option.icon" :size="16" />
                  <span>{{ option.label }}</span>
                </button>
              </div>
              <div class="settings-list">
                <div class="setting-row">
                  <span class="setting-icon"><AppIcon :name="settings.sound ? 'volume' : 'volume-off'" :size="16" /></span>
                  <div class="setting-text">
                    <strong>打字音效</strong>
                    <small>正确按键轻响，错误按键低沉提示</small>
                  </div>
                  <button
                    class="switch"
                    type="button"
                    role="switch"
                    :aria-checked="settings.sound"
                    :class="{ on: settings.sound }"
                    @click="toggleSetting('sound', '打字音效')"
                  >
                    <span></span>
                  </button>
                </div>
                <div class="setting-row">
                  <span class="setting-icon"><AppIcon name="keyboard" :size="16" /></span>
                  <div class="setting-text">
                    <strong>虚拟键盘</strong>
                    <small>练习时显示键盘与下一键高亮</small>
                  </div>
                  <button
                    class="switch"
                    type="button"
                    role="switch"
                    :aria-checked="settings.showKeyboard"
                    :class="{ on: settings.showKeyboard }"
                    @click="toggleSetting('showKeyboard', '虚拟键盘')"
                  >
                    <span></span>
                  </button>
                </div>
                <div class="setting-row">
                  <span class="setting-icon"><AppIcon name="finger" :size="16" /></span>
                  <div class="setting-text">
                    <strong>指法提示</strong>
                    <small>用颜色标记每个按键应由哪根手指敲击</small>
                  </div>
                  <button
                    class="switch"
                    type="button"
                    role="switch"
                    :aria-checked="settings.fingerHints"
                    :class="{ on: settings.fingerHints }"
                    @click="toggleSetting('fingerHints', '指法提示')"
                  >
                    <span></span>
                  </button>
                </div>
              </div>
            </section>

            <section class="card side-card mini-cta">
              <AppIcon name="spark" :size="20" />
              <h3>保持练习节奏</h3>
              <p>用练习计划把目标拆成每天的小任务，比一次性冲刺更有效。</p>
              <router-link class="btn btn-soft btn-sm" to="/plans">创建练习计划</router-link>
            </section>
          </div>
        </div>
      </template>
    </div>
  </main>
</template>

<style scoped>
.profile-head {
  padding: 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.profile-main {
  display: flex;
  align-items: center;
  gap: 20px;
}

.big-avatar {
  width: 68px;
  height: 68px;
  border-radius: 20px;
  object-fit: cover;
  border: 1px solid var(--line-strong);
}

.big-avatar-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, var(--avatar-bg-1), var(--avatar-bg-2));
  color: var(--accent);
  font-family: var(--font-display);
  font-size: 30px;
  border: 1px solid rgba(240, 179, 90, 0.28);
}

.name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.name-row h1 {
  font-size: 30px;
  line-height: 1.1;
}

.profile-email {
  margin-top: 6px;
  font-size: 12.5px;
  color: var(--muted);
  font-family: var(--font-mono);
}

.profile-join {
  margin-top: 3px;
  font-size: 11px;
  color: var(--faint);
}

.profile-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 16px;
}

.stat-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  position: relative;
}

.stat-icon {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--surface-3);
  color: var(--muted);
}

.stat-icon.accent { color: var(--accent); background: var(--accent-soft); }
.stat-icon.mint { color: var(--mint); background: var(--mint-soft); }
.stat-icon.violet { color: var(--violet); background: var(--violet-soft); }

.stat-value {
  font-family: var(--font-mono);
  font-size: 30px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.03em;
  margin-top: 6px;
}

.stat-value i {
  font-style: normal;
  font-size: 10px;
  color: var(--faint);
  font-weight: 400;
  margin-left: 4px;
}

.stat-label {
  font-size: 11px;
  color: var(--faint);
}

.profile-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.left-col,
.right-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activity-card,
.history-card,
.side-card {
  padding: 24px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.card-head h2 {
  font-size: 16px;
  font-weight: 600;
}

.card-head p {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--faint);
}

.head-link {
  font-size: 11.5px;
  color: var(--muted);
}

.head-link:hover {
  color: var(--accent);
}

.chart {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 150px;
  padding-top: 6px;
}

.chart-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  height: 100%;
}

.bar-wrap {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bar {
  width: 100%;
  max-width: 22px;
  border-radius: 4px 4px 2px 2px;
  background: linear-gradient(180deg, var(--accent), rgba(240, 179, 90, 0.32));
  transition: height 0.5s var(--ease), background 0.2s ease;
  min-height: 4px;
}

.bar:hover {
  background: var(--accent-strong);
}

.bar.is-empty {
  background: var(--bar-empty);
}

.bar-label {
  font-family: var(--font-mono);
  font-size: 8.5px;
  color: var(--faint);
  white-space: nowrap;
}

.chart-hint {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  font-size: 11.5px;
  color: var(--faint);
}

.chart-hint a {
  color: var(--accent);
  margin-left: 6px;
}

.history-list {
  display: flex;
  flex-direction: column;
}

.history-row {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) 100px 100px 80px 100px;
  align-items: center;
  gap: 10px;
  padding: 11px 0;
  border-bottom: 1px solid rgba(232, 238, 250, 0.05);
  font-size: 12px;
  color: var(--text-soft);
}

.history-row:last-child {
  border-bottom: 0;
}

.history-row-head {
  font-size: 9.5px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--faint);
  padding: 8px 0;
  border-bottom: 1px solid var(--line);
}

.h-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.h-score {
  font-family: var(--font-mono);
  color: var(--accent);
}

.h-score small {
  font-size: 8.5px;
  color: var(--faint);
  margin-left: 3px;
  font-family: var(--font-sans);
}

.h-acc,
.h-date {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--muted);
}

.history-empty {
  border: 0;
  padding: 40px 16px;
}

.cat-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cat-stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 7px;
}

.cat-name {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--text-soft);
}

.cat-name i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.cat-meta {
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--faint);
}

.cat-acc {
  display: block;
  margin-top: 6px;
  font-size: 9.5px;
  color: var(--faint);
}

.side-empty {
  font-size: 11.5px;
  color: var(--faint);
  padding: 8px 0;
}

.settings-list {
  display: flex;
  flex-direction: column;
}

.theme-label {
  display: block;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--faint);
  margin-bottom: 8px;
}

.theme-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-bottom: 14px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
}

.theme-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 58px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--soft-bg);
  color: var(--muted);
  font-size: 10.5px;
  transition: all 0.2s var(--ease);
}

.theme-option:hover {
  color: var(--text);
  border-color: var(--line-strong);
}

.theme-option.is-active {
  color: var(--accent);
  border-color: rgba(240, 179, 90, 0.4);
  background: var(--accent-soft);
}

.setting-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(232, 238, 250, 0.05);
}

.setting-row:last-child {
  border-bottom: 0;
}

.setting-icon {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--surface-2);
  border: 1px solid var(--line);
  color: var(--muted);
  flex: none;
}

.setting-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.setting-text strong {
  font-size: 12px;
  font-weight: 600;
}

.setting-text small {
  font-size: 10px;
  color: var(--faint);
  line-height: 1.5;
}

.switch {
  width: 38px;
  height: 22px;
  border-radius: 99px;
  border: 1px solid var(--line-strong);
  background: var(--surface-3);
  padding: 2px;
  display: inline-flex;
  align-items: center;
  flex: none;
  transition: all 0.22s var(--ease);
}

.switch span {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--faint);
  transition: all 0.22s var(--ease);
}

.switch.on {
  background: var(--accent);
  border-color: var(--accent);
}

.switch.on span {
  transform: translateX(16px);
  background: #181307;
}

.mini-cta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  background:
    radial-gradient(220px 140px at 100% 0%, rgba(240, 179, 90, 0.1), transparent 70%),
    var(--surface);
}

.mini-cta > :first-child {
  color: var(--accent);
}

.mini-cta h3 {
  font-size: 14px;
  font-weight: 600;
}

.mini-cta p {
  font-size: 11px;
  color: var(--faint);
  line-height: 1.7;
}

.mini-cta .btn {
  margin-top: 4px;
}

@media (max-width: 1100px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 720px) {
  .profile-head {
    padding: 20px;
  }
  .profile-actions {
    width: 100%;
  }
  .history-row {
    grid-template-columns: minmax(0, 1.5fr) 90px 80px;
  }
  .history-row > :nth-child(2),
  .history-row > :nth-child(5) {
    display: none;
  }
  .chart {
    height: 120px;
    gap: 3px;
  }
  .bar-label {
    font-size: 7.5px;
  }
}
</style>
