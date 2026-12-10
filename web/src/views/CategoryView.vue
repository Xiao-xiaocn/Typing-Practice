<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppIcon from '../components/AppIcon.vue';
import { api } from '../api';
import { useAuthStore } from '../stores/auth';
import { DIFFICULTY_LABELS } from '../lib/format';

const route = useRoute();
const auth = useAuthStore();

const category = ref(null);
const levels = ref([]);
const languages = ref([]);
const activeLang = ref('all');
const bestMap = ref({});
const loading = ref(true);
const error = ref('');

const categoryId = computed(() => String(route.params.category || ''));

const visibleLevels = computed(() => {
  if (categoryId.value !== 'code' || activeLang.value === 'all') return levels.value;
  return levels.value.filter((level) => level.lang === activeLang.value);
});

const metricKey = computed(() => (category.value?.metric === 'cpm' ? 'cpm' : 'wpm'));
const metricUnit = computed(() => (metricKey.value === 'cpm' ? '字/分' : 'WPM'));

const recommendedId = computed(() => {
  const first = visibleLevels.value.find((level) => !bestMap.value[level.id]);
  return first ? first.id : null;
});

async function load() {
  loading.value = true;
  error.value = '';
  try {
    const data = await api(`/categories/${categoryId.value}`);
    category.value = data.category;
    levels.value = data.levels || [];
    languages.value = data.codeLanguages || [];
    if (categoryId.value === 'code' && languages.value.length) {
      activeLang.value = languages.value[0].id;
    } else {
      activeLang.value = 'all';
    }

    if (auth.isLoggedIn) {
      try {
        const history = await api('/results/me?limit=100');
        const map = {};
        for (const item of history.results || []) {
          if (!item.levelId) continue;
          const score = metricKey.value === 'cpm' ? item.cpm : item.wpm;
          if (!map[item.levelId] || score > map[item.levelId].score) {
            map[item.levelId] = { score, accuracy: item.accuracy };
          }
        }
        bestMap.value = map;
      } catch {
        bestMap.value = {};
      }
    }
  } catch (err) {
    error.value = err.message || '加载失败';
  } finally {
    loading.value = false;
  }
}

watch(categoryId, load, { immediate: true });

function difficultyLabel(level) {
  return DIFFICULTY_LABELS[level.difficulty] || '入门';
}

function langAccent(langId) {
  return languages.value.find((item) => item.id === langId)?.accent || 'var(--blue)';
}
</script>

<template>
  <main class="page">
    <div class="container">
      <div v-if="loading" class="page-loading"><span class="spinner"></span>正在加载关卡…</div>

      <div v-else-if="error" class="empty">
        <span class="empty-icon"><AppIcon name="alert" :size="22" /></span>
        <h3>加载失败</h3>
        <p>{{ error }}</p>
        <router-link class="btn btn-primary" to="/practice">返回练习体系</router-link>
      </div>

      <template v-else-if="category">
        <router-link class="breadcrumb" to="/practice">
          <AppIcon name="arrow-left" :size="14" /> 全部练习体系
        </router-link>

        <header class="page-head">
          <div>
            <span class="eyebrow" :style="{ color: category.accent }">{{ category.subtitle }}</span>
            <h1>{{ category.name }}</h1>
            <p>{{ category.description }}</p>
          </div>
          <div class="head-side">
            <span class="badge">{{ category.levelCount }} 个关卡</span>
            <span class="badge">{{ metricUnit }}</span>
            <span v-if="category.inputMode === 'ime'" class="badge">系统输入法</span>
            <router-link v-if="auth.isLoggedIn" class="head-plan" to="/plans">
              <AppIcon name="calendar" :size="14" /> 加入练习计划
            </router-link>
          </div>
        </header>

        <div v-if="categoryId === 'code'" class="lang-tabs chips">
          <button
            v-for="lang in languages"
            :key="lang.id"
            class="chip"
            :class="{ 'is-active': activeLang === lang.id }"
            type="button"
            @click="activeLang = lang.id"
          >
            <i class="lang-dot" :style="{ background: lang.accent }"></i>
            {{ lang.name }}
          </button>
        </div>

        <div v-if="categoryId === 'shuangpin'" class="sp-note card">
          <span class="sp-note-icon"><AppIcon name="shuangpin" :size="18" /></span>
          <div>
            <strong>编码直打模式</strong>
            <p>练习时直接敲击每个汉字的双拼编码，键盘会高亮下一键，并在每个字母键上标注小鹤韵母映射。</p>
          </div>
        </div>

        <div class="level-grid">
          <router-link
            v-for="level in visibleLevels"
            :key="level.id"
            class="level-card card card-hover"
            :class="{ 'is-recommended': level.id === recommendedId }"
            :style="{ '--cat': category.accent }"
            :to="`/practice/${categoryId}/${level.id}`"
          >
            <div class="level-top">
              <span class="level-index">{{ String(level.index).padStart(2, '0') }}</span>
              <div class="level-badges">
                <span v-if="level.langName" class="badge" :style="{ color: langAccent(level.lang), borderColor: langAccent(level.lang) + '44' }">
                  {{ level.langName }}
                </span>
                <span class="badge">{{ difficultyLabel(level) }}</span>
                <span v-if="level.id === recommendedId" class="badge badge-accent">推荐从这里开始</span>
                <span v-else-if="bestMap[level.id]" class="badge badge-mint"><AppIcon name="check" :size="11" /> 已完成</span>
              </div>
            </div>
            <h2>{{ level.title }}</h2>
            <p class="level-desc">{{ level.description }}</p>
            <div class="level-foot">
              <span class="difficulty-dots">
                <i v-for="n in 4" :key="n" :class="{ on: n <= level.difficulty }"></i>
              </span>
              <span v-if="bestMap[level.id]" class="level-best">
                最佳 <b>{{ bestMap[level.id].score }}</b> {{ metricUnit }}
              </span>
              <span v-else class="level-best muted">尚未练习</span>
              <span class="level-go"><AppIcon name="play" :size="13" /> 开始</span>
            </div>
          </router-link>
        </div>

        <div v-if="!visibleLevels.length" class="empty">
          <span class="empty-icon"><AppIcon name="keyboard" :size="22" /></span>
          <h3>该语言暂无关卡</h3>
          <p>更多内容正在准备中，先试试其他编程语言吧。</p>
        </div>
      </template>
    </div>
  </main>
</template>

<style scoped>
.breadcrumb {
  margin-bottom: 22px;
}

.head-side {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.head-plan {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: 6px;
  font-size: 12.5px;
  color: var(--accent);
}

.head-plan:hover {
  text-decoration: underline;
}

.lang-tabs {
  margin-bottom: 22px;
}

.lang-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.sp-note {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 18px 20px;
  margin-bottom: 22px;
  border-color: rgba(155, 140, 255, 0.22);
  background: var(--violet-soft);
}

.sp-note-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--violet-soft);
  color: var(--violet);
  flex: none;
}

.sp-note strong {
  font-size: 13px;
}

.sp-note p {
  margin-top: 3px;
  font-size: 12px;
  color: var(--muted);
  line-height: 1.7;
}

.level-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.level-card {
  position: relative;
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
}

.level-card.is-recommended {
  border-color: rgba(240, 179, 90, 0.32);
}

.level-card.is-recommended::after {
  content: "";
  position: absolute;
  left: 0;
  top: 24px;
  bottom: 24px;
  width: 2px;
  border-radius: 99px;
  background: var(--accent);
}

.level-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.level-index {
  font-family: var(--font-display);
  font-size: 34px;
  line-height: 1;
  color: var(--index-ink);
}

.level-badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}

.level-card h2 {
  margin-top: 16px;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.level-desc {
  margin-top: 6px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--muted);
  flex: 1;
}

.level-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid var(--line);
  font-size: 11px;
  color: var(--faint);
}

.difficulty-dots {
  display: inline-flex;
  gap: 3px;
}

.difficulty-dots i {
  width: 12px;
  height: 3px;
  border-radius: 99px;
  background: var(--line);
}

.difficulty-dots i.on {
  background: var(--cat);
}

.level-best {
  color: var(--muted);
}

.level-best b {
  font-family: var(--font-mono);
  color: var(--text-soft);
}

.level-go {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text-soft);
  transition: color 0.2s ease;
}

.level-card:hover .level-go {
  color: var(--accent);
}

@media (max-width: 860px) {
  .level-grid {
    grid-template-columns: 1fr;
  }
}
</style>
