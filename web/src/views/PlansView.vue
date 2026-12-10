<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import AppIcon from '../components/AppIcon.vue';
import AppModal from '../components/AppModal.vue';
import { api } from '../api';
import { toast } from '../lib/toast';
import { CATEGORY_LABELS, formatDate } from '../lib/format';
import { FALLBACK_CATEGORIES, CATEGORY_BY_ID } from '../lib/constants';

const plans = ref([]);
const categories = ref(FALLBACK_CATEGORIES);
const loading = ref(true);
const modalOpen = ref(false);
const saving = ref(false);
const deleteTarget = ref(null);

const form = reactive({
  title: '',
  note: '',
  category: 'keys',
  levelId: '',
  target: 3,
  items: [],
});

const categoryLevels = computed(() => {
  const category = categories.value.find((item) => item.id === form.category);
  return category?.levels || [];
});

const formCategoryMeta = computed(() => CATEGORY_BY_ID[form.category] || categories.value[0]);

function openCreate() {
  form.title = '';
  form.note = '';
  form.category = categories.value[0]?.id || 'keys';
  form.levelId = categoryLevels.value[0]?.id || '';
  form.target = 3;
  form.items = [];
  modalOpen.value = true;
}

function addItem() {
  const level = categoryLevels.value.find((item) => item.id === form.levelId);
  if (!level) {
    toast('请选择关卡', 'error');
    return;
  }
  if (form.items.some((item) => item.levelId === level.id)) {
    toast('该关卡已在计划中', 'info');
    return;
  }
  form.items.push({
    levelId: level.id,
    title: level.title,
    category: form.category,
    target: Math.min(99, Math.max(1, Number(form.target) || 1)),
  });
}

function removeItem(levelId) {
  form.items = form.items.filter((item) => item.levelId !== levelId);
}

async function createPlan() {
  if (!form.title.trim()) {
    toast('请填写计划名称', 'error');
    return;
  }
  if (!form.items.length) {
    toast('请至少添加一个关卡', 'error');
    return;
  }
  saving.value = true;
  try {
    await api('/plans', {
      method: 'POST',
      body: {
        title: form.title.trim(),
        note: form.note.trim(),
        items: form.items.map((item) => ({ levelId: item.levelId, target: item.target })),
      },
    });
    toast('练习计划已创建');
    modalOpen.value = false;
    await load();
  } catch (err) {
    toast(err.message || '创建失败', 'error');
  } finally {
    saving.value = false;
  }
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  try {
    await api(`/plans/${deleteTarget.value.id}`, { method: 'DELETE' });
    toast('计划已删除');
    deleteTarget.value = null;
    await load();
  } catch (err) {
    toast(err.message || '删除失败', 'error');
  }
}

function categoryName(id) {
  return CATEGORY_LABELS[id] || id;
}

function practicePath(item) {
  return `/practice/${item.category}/${item.levelId}`;
}

async function load() {
  loading.value = true;
  try {
    const [planData, catData] = await Promise.all([api('/plans'), api('/categories')]);
    plans.value = planData.plans || [];
    if (catData.categories?.length) categories.value = catData.categories;
    if (!categoryLevels.value.some((level) => level.id === form.levelId)) {
      form.levelId = categoryLevels.value[0]?.id || '';
    }
  } catch (err) {
    toast(err.message || '加载练习计划失败', 'error');
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<template>
  <main class="page">
    <div class="container">
      <header class="page-head">
        <div>
          <span class="eyebrow">Practice Plan</span>
          <h1>练习计划</h1>
          <p>把目标拆成具体的关卡与次数。完成练习后，进度会自动更新。</p>
        </div>
        <button class="btn btn-primary" type="button" @click="openCreate">
          <AppIcon name="plus" :size="16" /> 新建计划
        </button>
      </header>

      <div v-if="loading" class="page-loading"><span class="spinner"></span>正在加载计划…</div>

      <div v-else-if="plans.length" class="plan-list">
        <article v-for="plan in plans" :key="plan.id" class="plan-card card">
          <div class="plan-head">
            <div class="plan-title-wrap">
              <div class="plan-title-row">
                <h2>{{ plan.title }}</h2>
                <span v-if="plan.completed" class="badge badge-mint"><AppIcon name="check" :size="11" /> 已完成</span>
                <span v-else class="badge">{{ plan.progress }}%</span>
              </div>
              <p v-if="plan.note" class="plan-note">{{ plan.note }}</p>
              <p class="plan-date">创建于 {{ formatDate(plan.createdAt) }}</p>
            </div>
            <div class="plan-actions">
              <div class="plan-progress">
                <span class="plan-progress-value">{{ plan.progress }}<i>%</i></span>
                <div class="progress-track">
                  <div class="progress-fill" :style="{ width: `${plan.progress}%` }"></div>
                </div>
              </div>
              <button class="icon-btn danger" type="button" title="删除计划" @click="deleteTarget = plan">
                <AppIcon name="trash" :size="15" />
              </button>
            </div>
          </div>

          <div class="plan-items">
            <div v-for="item in plan.items" :key="item.levelId" class="plan-item">
              <span class="item-check" :class="{ done: item.done >= item.target }">
                <AppIcon :name="item.done >= item.target ? 'check' : 'target'" :size="14" />
              </span>
              <div class="item-body">
                <div class="item-top">
                  <span class="item-title">{{ item.title }}</span>
                  <span class="badge">{{ categoryName(item.category) }}</span>
                </div>
                <div class="item-progress">
                  <div class="progress-track">
                    <div
                      class="progress-fill"
                      :style="{ width: `${Math.min(100, (item.done / item.target) * 100)}%` }"
                    ></div>
                  </div>
                  <span class="item-count">{{ item.done }} / {{ item.target }}</span>
                </div>
              </div>
              <router-link class="btn btn-soft btn-sm item-go" :to="practicePath(item)">
                去练习
              </router-link>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="empty">
        <span class="empty-icon"><AppIcon name="calendar" :size="22" /></span>
        <h3>还没有练习计划</h3>
        <p>创建一个计划，例如「本周完成 5 次基准键位与 3 次英文常用词汇」。</p>
        <button class="btn btn-primary" type="button" @click="openCreate">
          <AppIcon name="plus" :size="16" /> 创建第一个计划
        </button>
      </div>
    </div>

    <AppModal :open="modalOpen" title="新建练习计划" width="620px" @close="modalOpen = false">
      <div class="grid-2">
        <div class="field">
          <label for="plan-title">计划名称</label>
          <input id="plan-title" v-model="form.title" class="input" maxlength="60" placeholder="例如：每日 10 分钟热身" />
        </div>
        <div class="field">
          <label for="plan-note">备注（可选）</label>
          <input id="plan-note" v-model="form.note" class="input" maxlength="200" placeholder="例如：重点练准确率" />
        </div>
      </div>

      <div class="builder">
        <span class="builder-label">添加关卡</span>
        <div class="builder-row">
          <select v-model="form.category" class="select" @change="form.levelId = categoryLevels[0]?.id || ''">
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
          <select v-model="form.levelId" class="select level-select">
            <option v-for="level in categoryLevels" :key="level.id" :value="level.id">
              {{ String(level.index).padStart(2, '0') }} · {{ level.title }}
            </option>
          </select>
          <input v-model.number="form.target" class="input target-input" type="number" min="1" max="99" />
          <button class="btn btn-soft" type="button" @click="addItem">
            <AppIcon name="plus" :size="15" /> 添加
          </button>
        </div>
      </div>

      <div v-if="form.items.length" class="item-list">
        <div v-for="item in form.items" :key="item.levelId" class="builder-item">
          <span class="builder-index" :style="{ background: formCategoryMeta?.accent }"></span>
          <span class="builder-name">{{ item.title }}</span>
          <span class="builder-cat">{{ categoryName(item.category) }}</span>
          <span class="builder-target">目标 {{ item.target }} 次</span>
          <button class="icon-btn" type="button" @click="removeItem(item.levelId)">
            <AppIcon name="close" :size="13" />
          </button>
        </div>
      </div>
      <p v-else class="form-hint">选择关卡与目标次数，然后点击「添加」。</p>

      <template #footer>
        <button class="btn btn-ghost" type="button" @click="modalOpen = false">取消</button>
        <button class="btn btn-primary" type="button" :disabled="saving" @click="createPlan">
          {{ saving ? '创建中…' : '创建计划' }}
        </button>
      </template>
    </AppModal>

    <AppModal :open="Boolean(deleteTarget)" title="删除计划" width="420px" @close="deleteTarget = null">
      <p class="confirm-text">确定要删除《{{ deleteTarget?.title }}》吗？已产生的练习记录会保留。</p>
      <template #footer>
        <button class="btn btn-ghost" type="button" @click="deleteTarget = null">取消</button>
        <button class="btn btn-danger" type="button" @click="confirmDelete">确认删除</button>
      </template>
    </AppModal>
  </main>
</template>

<style scoped>
.plan-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.plan-card {
  padding: 26px;
}

.plan-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 26px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line);
}

.plan-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.plan-title-row h2 {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 600;
}

.plan-note {
  margin-top: 6px;
  font-size: 12px;
  color: var(--muted);
}

.plan-date {
  margin-top: 4px;
  font-size: 10.5px;
  color: var(--faint);
}

.plan-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: none;
}

.plan-progress {
  width: 150px;
}

.plan-progress-value {
  display: block;
  text-align: right;
  font-family: var(--font-mono);
  font-size: 20px;
  font-weight: 600;
  color: var(--accent);
  margin-bottom: 6px;
}

.plan-progress-value i {
  font-style: normal;
  font-size: 10px;
  color: var(--faint);
}

.icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--faint);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;
}

.icon-btn:hover {
  color: var(--text);
  background: var(--surface-2);
}

.icon-btn.danger:hover {
  color: var(--coral);
  border-color: rgba(255, 139, 126, 0.3);
  background: var(--coral-soft);
}

.plan-items {
  display: flex;
  flex-direction: column;
}

.plan-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid rgba(232, 238, 250, 0.05);
}

.plan-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.item-check {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--faint);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.item-check.done {
  color: var(--mint);
  background: var(--mint-soft);
  border-color: rgba(99, 216, 182, 0.3);
}

.item-body {
  flex: 1;
  min-width: 0;
}

.item-top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.item-title {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-soft);
}

.item-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.item-progress .progress-track {
  flex: 1;
  max-width: 300px;
  height: 4px;
}

.item-count {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--faint);
  white-space: nowrap;
}

.item-go {
  flex: none;
}

.builder {
  padding: 16px;
  border-radius: var(--radius);
  border: 1px solid var(--line);
  background: var(--soft-bg);
}

.builder-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-soft);
  margin-bottom: 10px;
}

.builder-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.builder-row .select {
  flex: 1;
  min-width: 140px;
}

.target-input {
  width: 80px;
  flex: none;
}

.item-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.builder-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 9px;
  background: var(--surface-2);
  font-size: 12px;
}

.builder-index {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex: none;
}

.builder-name {
  flex: 1;
  color: var(--text-soft);
}

.builder-cat,
.builder-target {
  font-size: 10.5px;
  color: var(--faint);
}

.confirm-text {
  font-size: 13.5px;
  color: var(--text-soft);
  line-height: 1.8;
}

@media (max-width: 720px) {
  .plan-head {
    flex-direction: column;
    gap: 14px;
  }
  .plan-actions {
    width: 100%;
    justify-content: space-between;
  }
  .plan-progress {
    flex: 1;
    max-width: 220px;
  }
  .plan-item {
    flex-wrap: wrap;
  }
  .item-go {
    margin-left: 44px;
  }
}
</style>
