<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import AppIcon from '../components/AppIcon.vue';
import AppModal from '../components/AppModal.vue';
import { api } from '../api';
import { toast } from '../lib/toast';
import { useAuthStore } from '../stores/auth';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, formatDate, formatNumber } from '../lib/format';
import { FALLBACK_CATEGORIES } from '../lib/constants';

const auth = useAuthStore();
const tab = ref('overview');

const overview = ref(null);
const categoryStats = ref([]);
const recentUsers = ref([]);
const overviewLoading = ref(true);

const users = ref([]);
const userTotal = ref(0);
const page = ref(1);
const pageSize = 10;
const search = ref('');
const usersLoading = ref(false);
const deleteTarget = ref(null);

const levels = ref([]);
const levelFilter = ref('all');
const levelsLoading = ref(false);
const levelModalOpen = ref(false);
const savingLevel = ref(false);
const levelForm = reactive({
  id: '',
  title: '',
  description: '',
  text: '',
  categoryName: '',
  langName: '',
  editableText: true,
});

const totalPages = computed(() => Math.max(1, Math.ceil(userTotal.value / pageSize)));
const levelCategories = computed(() => {
  const ids = [...new Set(levels.value.map((level) => level.category))];
  return ids.map((id) => ({
    id,
    name: CATEGORY_LABELS[id] || id,
    accent: FALLBACK_CATEGORIES.find((cat) => cat.id === id)?.accent || 'var(--muted)',
  }));
});
const filteredLevels = computed(() =>
  levelFilter.value === 'all'
    ? levels.value
    : levels.value.filter((level) => level.category === levelFilter.value)
);

async function loadOverview() {
  overviewLoading.value = true;
  try {
    const data = await api('/admin/overview');
    overview.value = data.overview;
    categoryStats.value = data.categories || [];
    recentUsers.value = data.recentUsers || [];
  } catch (err) {
    toast(err.message || '加载概览失败', 'error');
  } finally {
    overviewLoading.value = false;
  }
}

async function loadUsers() {
  usersLoading.value = true;
  try {
    const qs = new URLSearchParams({
      page: String(page.value),
      pageSize: String(pageSize),
    });
    if (search.value.trim()) qs.set('search', search.value.trim());
    const data = await api(`/admin/users?${qs.toString()}`);
    users.value = data.users || [];
    userTotal.value = data.total || 0;
  } catch (err) {
    toast(err.message || '加载用户失败', 'error');
  } finally {
    usersLoading.value = false;
  }
}

async function loadLevels() {
  levelsLoading.value = true;
  try {
    const data = await api('/admin/levels');
    levels.value = data.levels || [];
  } catch (err) {
    toast(err.message || '加载关卡失败', 'error');
  } finally {
    levelsLoading.value = false;
  }
}

let searchTimer = null;
watch(search, () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => {
    page.value = 1;
    loadUsers();
  }, 350);
});

watch(tab, (value) => {
  if (value === 'users' && !users.value.length) loadUsers();
  if (value === 'levels' && !levels.value.length) loadLevels();
});

function changePage(delta) {
  const next = Math.min(totalPages.value, Math.max(1, page.value + delta));
  if (next === page.value) return;
  page.value = next;
  loadUsers();
}

async function toggleRole(user) {
  const role = user.role === 'admin' ? 'user' : 'admin';
  try {
    await api(`/admin/users/${user.id}`, { method: 'PATCH', body: { role } });
    toast(role === 'admin' ? `已将 ${user.username} 设为管理员` : `已取消 ${user.username} 的管理员权限`);
    await loadUsers();
  } catch (err) {
    toast(err.message || '操作失败', 'error');
  }
}

async function toggleBan(user) {
  try {
    await api(`/admin/users/${user.id}`, { method: 'PATCH', body: { banned: !user.banned } });
    toast(user.banned ? `已解封 ${user.username}` : `已封禁 ${user.username}`);
    await loadUsers();
  } catch (err) {
    toast(err.message || '操作失败', 'error');
  }
}

async function confirmDeleteUser() {
  if (!deleteTarget.value) return;
  try {
    await api(`/admin/users/${deleteTarget.value.id}`, { method: 'DELETE' });
    toast(`已删除用户 ${deleteTarget.value.username}`);
    deleteTarget.value = null;
    await loadUsers();
    loadOverview();
  } catch (err) {
    toast(err.message || '删除失败', 'error');
  }
}

function editLevel(level) {
  levelForm.id = level.id;
  levelForm.title = level.title;
  levelForm.description = level.description;
  levelForm.text = level.text;
  levelForm.categoryName = level.categoryName;
  levelForm.langName = level.langName || '';
  levelForm.editableText = level.editableText;
  levelModalOpen.value = true;
}

async function saveLevel() {
  if (!levelForm.title.trim()) {
    toast('请填写关卡标题', 'error');
    return;
  }
  savingLevel.value = true;
  try {
    const body = { title: levelForm.title.trim(), description: levelForm.description.trim() };
    if (levelForm.editableText) body.text = levelForm.text;
    await api(`/admin/levels/${levelForm.id}`, { method: 'PATCH', body });
    toast('关卡已更新');
    levelModalOpen.value = false;
    await loadLevels();
    if (tab.value === 'overview') loadOverview();
  } catch (err) {
    toast(err.message || '保存失败', 'error');
  } finally {
    savingLevel.value = false;
  }
}

function categoryName(id) {
  return CATEGORY_LABELS[id] || id;
}

function difficultyLabel(value) {
  return DIFFICULTY_LABELS[value] || '入门';
}

onMounted(loadOverview);
</script>

<template>
  <main class="page">
    <div class="container">
      <header class="page-head">
        <div>
          <span class="eyebrow">Administration</span>
          <h1>管理后台</h1>
          <p>查看平台运行数据、管理用户与维护内置关卡内容。</p>
        </div>
        <div class="admin-id">
          <span class="badge badge-accent"><AppIcon name="shield" :size="11" /> 管理员</span>
          <span class="admin-name">{{ auth.displayName }}</span>
        </div>
      </header>

      <div class="seg admin-tabs">
        <button type="button" :class="{ 'is-active': tab === 'overview' }" @click="tab = 'overview'">平台概览</button>
        <button type="button" :class="{ 'is-active': tab === 'users' }" @click="tab = 'users'">用户管理</button>
        <button type="button" :class="{ 'is-active': tab === 'levels' }" @click="tab = 'levels'">关卡管理</button>
      </div>

      <!-- 概览 -->
      <template v-if="tab === 'overview'">
        <div v-if="overviewLoading" class="page-loading"><span class="spinner"></span>加载数据中…</div>
        <template v-else-if="overview">
          <div class="stat-grid">
            <div class="stat-card card">
              <span class="stat-label">注册用户</span>
              <span class="stat-value">{{ formatNumber(overview.users) }}</span>
              <span class="stat-foot">今日新增 {{ overview.todayUsers }}</span>
            </div>
            <div class="stat-card card">
              <span class="stat-label">累计练习</span>
              <span class="stat-value">{{ formatNumber(overview.results) }}</span>
              <span class="stat-foot">今日 {{ overview.todayResults }} 次</span>
            </div>
            <div class="stat-card card">
              <span class="stat-label">本周活跃用户</span>
              <span class="stat-value">{{ formatNumber(overview.weekActiveUsers) }}</span>
              <span class="stat-foot">近 7 天有练习记录</span>
            </div>
            <div class="stat-card card">
              <span class="stat-label">平均速度</span>
              <span class="stat-value">{{ overview.avgWpm }}<i>WPM</i></span>
              <span class="stat-foot">全站练习平均值</span>
            </div>
            <div class="stat-card card">
              <span class="stat-label">累计输入字符</span>
              <span class="stat-value">{{ formatNumber(overview.totalChars) }}</span>
              <span class="stat-foot">所有练习成绩合计</span>
            </div>
            <div class="stat-card card highlight">
              <span class="stat-label">数据库</span>
              <span class="stat-value db-value">SQLite / MySQL / PostgreSQL</span>
              <span class="stat-foot">通过 DB_CLIENT 切换</span>
            </div>
          </div>

          <div class="overview-grid">
            <section class="card panel">
              <div class="panel-head">
                <h2>各体系练习量</h2>
                <span class="badge">按练习次数</span>
              </div>
              <div v-if="categoryStats.length" class="cat-list">
                <div v-for="item in categoryStats" :key="item.category" class="cat-row">
                  <span class="cat-name">{{ item.name }}</span>
                  <div class="cat-bar">
                    <div
                      class="cat-bar-fill"
                      :style="{
                        width: `${Math.max(4, (item.sessions / Math.max(...categoryStats.map((c) => c.sessions))) * 100)}%`,
                        background: FALLBACK_CATEGORIES.find((c) => c.id === item.category)?.accent || 'var(--accent)',
                      }"
                    ></div>
                  </div>
                  <span class="cat-meta">{{ item.sessions }} 次 · {{ item.avgWpm }} WPM</span>
                </div>
              </div>
              <p v-else class="panel-empty">暂无练习数据。</p>
            </section>

            <section class="card panel">
              <div class="panel-head">
                <h2>最新注册</h2>
                <span class="badge">{{ recentUsers.length }} 位</span>
              </div>
              <div v-if="recentUsers.length" class="recent-list">
                <div v-for="user in recentUsers" :key="user.id" class="recent-row">
                  <span class="recent-avatar">{{ user.username.slice(0, 1) }}</span>
                  <div class="recent-info">
                    <span class="recent-name">
                      {{ user.username }}
                      <span v-if="user.role === 'admin'" class="badge badge-accent">管理员</span>
                    </span>
                    <span class="recent-email">{{ user.email }}</span>
                  </div>
                  <span class="recent-date">{{ formatDate(user.createdAt) }}</span>
                </div>
              </div>
              <p v-else class="panel-empty">暂无用户。</p>
            </section>
          </div>
        </template>
      </template>

      <!-- 用户 -->
      <template v-else-if="tab === 'users'">
        <section class="card panel">
          <div class="panel-head toolbar">
            <h2>用户列表 <span class="panel-count">{{ userTotal }}</span></h2>
            <div class="search-box">
              <AppIcon name="search" :size="15" />
              <input v-model="search" type="search" placeholder="搜索用户名或邮箱…" />
            </div>
          </div>

          <div v-if="usersLoading" class="page-loading table-loading"><span class="spinner"></span>加载用户…</div>
          <div v-else-if="users.length" class="table-wrap admin-table">
            <table class="table">
              <thead>
                <tr>
                  <th>用户</th>
                  <th>邮箱</th>
                  <th>角色</th>
                  <th>状态</th>
                  <th>练习次数</th>
                  <th>注册时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in users" :key="user.id">
                  <td>
                    <span class="user-cell">
                      <img v-if="user.avatarUrl" class="avatar" :src="user.avatarUrl" alt="" />
                      <span v-else class="avatar avatar-fallback">{{ user.username.slice(0, 1) }}</span>
                      <span class="user-name">{{ user.username }}</span>
                      <span v-if="user.id === auth.user?.id" class="badge">你</span>
                    </span>
                  </td>
                  <td class="mono-cell">{{ user.email }}</td>
                  <td>
                    <span class="badge" :class="user.role === 'admin' ? 'badge-accent' : ''">
                      {{ user.role === 'admin' ? '管理员' : '用户' }}
                    </span>
                  </td>
                  <td>
                    <span class="badge" :class="user.banned ? 'badge-danger' : 'badge-mint'">
                      {{ user.banned ? '已封禁' : '正常' }}
                    </span>
                  </td>
                  <td class="mono-cell">{{ user.sessions }}</td>
                  <td class="mono-cell">{{ formatDate(user.createdAt) }}</td>
                  <td>
                    <div class="row-actions">
                      <button
                        class="btn btn-soft btn-sm"
                        type="button"
                        :disabled="user.id === auth.user?.id"
                        @click="toggleRole(user)"
                      >
                        {{ user.role === 'admin' ? '取消管理员' : '设为管理员' }}
                      </button>
                      <button
                        class="btn btn-soft btn-sm"
                        type="button"
                        :disabled="user.id === auth.user?.id"
                        @click="toggleBan(user)"
                      >
                        {{ user.banned ? '解封' : '封禁' }}
                      </button>
                      <button
                        class="icon-btn danger"
                        type="button"
                        title="删除用户"
                        :disabled="user.id === auth.user?.id"
                        @click="deleteTarget = user"
                      >
                        <AppIcon name="trash" :size="14" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="panel-empty">没有找到匹配的用户。</div>

          <div class="pagination">
            <span class="page-info">第 {{ page }} / {{ totalPages }} 页</span>
            <div class="page-actions">
              <button class="btn btn-soft btn-sm" type="button" :disabled="page <= 1" @click="changePage(-1)">上一页</button>
              <button class="btn btn-soft btn-sm" type="button" :disabled="page >= totalPages" @click="changePage(1)">下一页</button>
            </div>
          </div>
        </section>
      </template>

      <!-- 关卡 -->
      <template v-else>
        <section class="card panel">
          <div class="panel-head toolbar">
            <h2>关卡内容 <span class="panel-count">{{ levels.length }}</span></h2>
            <div class="chips">
              <button class="chip" :class="{ 'is-active': levelFilter === 'all' }" type="button" @click="levelFilter = 'all'">全部</button>
              <button
                v-for="cat in levelCategories"
                :key="cat.id"
                class="chip"
                :class="{ 'is-active': levelFilter === cat.id }"
                type="button"
                @click="levelFilter = cat.id"
              >
                <i class="chip-dot" :style="{ background: cat.accent }"></i>{{ cat.name }}
              </button>
            </div>
          </div>

          <div v-if="levelsLoading" class="page-loading table-loading"><span class="spinner"></span>加载关卡…</div>
          <div v-else class="table-wrap admin-table">
            <table class="table">
              <thead>
                <tr>
                  <th>所属体系</th>
                  <th>关卡 ID</th>
                  <th>标题</th>
                  <th>难度</th>
                  <th>更新时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="level in filteredLevels" :key="level.id">
                  <td>
                    <span class="badge">{{ categoryName(level.category) }}</span>
                    <span v-if="level.langName" class="lang-tag">{{ level.langName }}</span>
                  </td>
                  <td class="mono-cell">{{ level.id }}</td>
                  <td>{{ level.title }}</td>
                  <td>{{ difficultyLabel(level.difficulty) }}</td>
                  <td class="mono-cell">{{ formatDate(level.updatedAt) }}</td>
                  <td>
                    <button class="btn btn-soft btn-sm" type="button" @click="editLevel(level)">
                      <AppIcon name="edit" :size="13" /> 编辑
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>
    </div>

    <AppModal
      :open="levelModalOpen"
      :title="`编辑关卡 · ${levelForm.id}`"
      width="680px"
      @close="levelModalOpen = false"
    >
      <div class="grid-2">
        <div class="field">
          <label for="level-title">标题</label>
          <input id="level-title" v-model="levelForm.title" class="input" maxlength="80" />
        </div>
        <div class="field">
          <label>所属体系</label>
          <input class="input" :value="levelForm.categoryName + (levelForm.langName ? ' / ' + levelForm.langName : '')" disabled />
        </div>
      </div>
      <div class="field">
        <label for="level-desc">描述</label>
        <input id="level-desc" v-model="levelForm.description" class="input" maxlength="200" />
      </div>
      <div class="field">
        <label for="level-text">正文内容</label>
        <textarea
          id="level-text"
          v-model="levelForm.text"
          class="textarea level-text"
          :disabled="!levelForm.editableText"
          :placeholder="levelForm.editableText ? '输入练习文本…' : '双拼关卡编码由拼音自动生成，暂不支持直接编辑正文'"
        ></textarea>
        <span v-if="!levelForm.editableText" class="form-hint">
          小鹤双拼关卡的双拼编码由内置拼音标注自动生成，因此正文不可直接编辑。
        </span>
        <span v-else class="form-hint">修改后对所有练习者生效，请谨慎保存。</span>
      </div>
      <template #footer>
        <button class="btn btn-ghost" type="button" @click="levelModalOpen = false">取消</button>
        <button class="btn btn-primary" type="button" :disabled="savingLevel" @click="saveLevel">
          {{ savingLevel ? '保存中…' : '保存关卡' }}
        </button>
      </template>
    </AppModal>

    <AppModal :open="Boolean(deleteTarget)" title="删除用户" width="430px" @close="deleteTarget = null">
      <p class="confirm-text">
        确定要删除用户「{{ deleteTarget?.username }}」吗？该用户的练习记录、自定义文章与练习计划都会一并删除，且不可恢复。
      </p>
      <template #footer>
        <button class="btn btn-ghost" type="button" @click="deleteTarget = null">取消</button>
        <button class="btn btn-danger" type="button" @click="confirmDeleteUser">确认删除</button>
      </template>
    </AppModal>
  </main>
</template>

<style scoped>
.admin-id {
  display: flex;
  align-items: center;
  gap: 10px;
}

.admin-name {
  font-size: 12.5px;
  color: var(--muted);
}

.admin-tabs {
  margin-bottom: 22px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-bottom: 16px;
}

.stat-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-label {
  font-size: 11px;
  color: var(--faint);
  letter-spacing: 0.04em;
}

.stat-value {
  font-family: var(--font-mono);
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.03em;
}

.stat-value i {
  font-style: normal;
  font-size: 10px;
  color: var(--faint);
  margin-left: 4px;
  font-weight: 400;
}

.stat-value.db-value {
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.6;
  padding: 4px 0;
}

.stat-foot {
  font-size: 10.5px;
  color: var(--faint);
}

.stat-card.highlight {
  border-color: rgba(240, 179, 90, 0.22);
  background: linear-gradient(150deg, rgba(240, 179, 90, 0.06), transparent 60%), var(--surface);
}

.overview-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 16px;
}

.panel {
  padding: 24px;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.panel-head h2 {
  font-size: 16px;
  font-weight: 600;
}

.panel-count {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--faint);
  margin-left: 6px;
}

.toolbar {
  margin-bottom: 16px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--line-strong);
  background: var(--input-bg);
  color: var(--faint);
  min-width: 240px;
  transition: border-color 0.2s ease;
}

.search-box:focus-within {
  border-color: rgba(240, 179, 90, 0.5);
}

.search-box input {
  flex: 1;
  border: 0;
  background: transparent;
  outline: none;
  font-size: 12.5px;
  color: var(--text);
}

.search-box input::placeholder {
  color: var(--faint);
}

.cat-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.cat-row {
  display: grid;
  grid-template-columns: 80px minmax(0, 1fr) 150px;
  align-items: center;
  gap: 12px;
  font-size: 11.5px;
}

.cat-name {
  color: var(--text-soft);
}

.cat-bar {
  height: 6px;
  border-radius: 99px;
  background: var(--line);
  overflow: hidden;
}

.cat-bar-fill {
  height: 100%;
  border-radius: inherit;
  transition: width 0.4s var(--ease);
}

.cat-meta {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--faint);
  text-align: right;
}

.panel-empty {
  padding: 30px 0;
  text-align: center;
  font-size: 12px;
  color: var(--faint);
}

.recent-list {
  display: flex;
  flex-direction: column;
}

.recent-row {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
}

.recent-row:last-child {
  border-bottom: 0;
}

.recent-avatar {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--surface-3);
  border: 1px solid var(--line);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-soft);
  flex: none;
}

.recent-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.recent-name {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.recent-email {
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--faint);
  overflow: hidden;
  text-overflow: ellipsis;
}

.recent-date {
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--faint);
}

.admin-table {
  border: 0;
  background: transparent;
  border-radius: 0;
}

.admin-table .table {
  min-width: 760px;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--surface-3);
  border: 1px solid var(--line);
  font-size: 10px;
  font-weight: 600;
}

.user-name {
  font-size: 12px;
  color: var(--text-soft);
}

.mono-cell {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--muted);
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 5px;
}

.icon-btn {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--faint);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;
}

.icon-btn:hover:not(:disabled) {
  color: var(--coral);
  border-color: rgba(255, 139, 126, 0.3);
  background: var(--coral-soft);
}

.icon-btn:disabled,
.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.page-info {
  font-size: 11px;
  color: var(--faint);
}

.page-actions {
  display: flex;
  gap: 8px;
}

.chip-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.lang-tag {
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--faint);
  margin-left: 6px;
}

.level-text {
  min-height: 240px;
  font-family: var(--font-mono);
  font-size: 12.5px;
  white-space: pre;
}

.table-loading {
  padding: 60px 0;
}

.confirm-text {
  font-size: 13.5px;
  color: var(--text-soft);
  line-height: 1.8;
}

@media (max-width: 1000px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .overview-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .stat-grid {
    grid-template-columns: 1fr;
  }
  .search-box {
    width: 100%;
    min-width: 0;
  }
  .panel {
    padding: 18px;
  }
  .cat-row {
    grid-template-columns: 70px minmax(0, 1fr);
  }
  .cat-meta {
    grid-column: 2;
    text-align: left;
  }
}
</style>
