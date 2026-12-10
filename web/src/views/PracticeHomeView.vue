<script setup>
import { computed, onMounted, ref } from 'vue';
import AppIcon from '../components/AppIcon.vue';
import { api } from '../api';
import { FALLBACK_CATEGORIES } from '../lib/constants';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const categories = ref(FALLBACK_CATEGORIES);
const loading = ref(true);

const totalLevels = computed(() =>
  categories.value.reduce((sum, item) => sum + (item.levelCount || 0), 0)
);

onMounted(async () => {
  try {
    const data = await api('/categories');
    if (data.categories?.length) categories.value = data.categories;
  } catch {
    /* 保留默认展示 */
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <main class="page">
    <div class="container">
      <header class="page-head">
        <div>
          <span class="eyebrow">Practice Systems</span>
          <h1>{{ auth.isLoggedIn ? `继续吧，${auth.displayName}` : '选择练习体系' }}</h1>
          <p>
            五大体系从易到难拆分为多个关卡。建议从键位练习开始，建立稳定的盲打基础，再挑战双拼与代码输入。
          </p>
        </div>
        <div class="head-meta">
          <span class="badge">{{ totalLevels }} 个关卡</span>
          <span class="badge">自动保存成绩</span>
        </div>
      </header>

      <div v-if="loading" class="page-loading"><span class="spinner"></span>正在加载练习体系…</div>

      <div v-else class="category-grid">
        <router-link
          v-for="(cat, index) in categories"
          :key="cat.id"
          class="category-card card card-hover"
          :style="{ '--cat': cat.accent }"
          :to="`/practice/${cat.id}`"
        >
          <div class="cat-top">
            <span class="cat-icon"><AppIcon :name="cat.icon" :size="24" /></span>
            <span class="cat-index">{{ String(index + 1).padStart(2, '0') }}</span>
          </div>
          <div class="cat-body">
            <h2>{{ cat.name }}</h2>
            <p class="cat-sub">{{ cat.subtitle }}</p>
            <p class="cat-desc">{{ cat.description }}</p>
          </div>
          <div class="cat-foot">
            <div class="cat-tags">
              <span class="badge">{{ cat.levelCount }} 关</span>
              <span class="badge">{{ cat.metric === 'cpm' ? '字 / 分' : 'WPM' }}</span>
              <span v-if="cat.inputMode === 'ime'" class="badge">输入法</span>
            </div>
            <span class="cat-go"><AppIcon name="arrow-right" :size="16" /></span>
          </div>
        </router-link>

        <router-link class="category-card custom-card card card-hover" to="/custom">
          <div class="cat-top">
            <span class="cat-icon"><AppIcon name="upload" :size="24" /></span>
            <span class="cat-index">+</span>
          </div>
          <div class="cat-body">
            <h2>自定义文章</h2>
            <p class="cat-sub">把任何文本变成练习</p>
            <p class="cat-desc">
              导入文章、代码或诗句，系统会自动识别中文或英文，并生成即时练习。
            </p>
          </div>
          <div class="cat-foot">
            <div class="cat-tags">
              <span class="badge">个人题库</span>
              <span class="badge">自动识别</span>
            </div>
            <span class="cat-go"><AppIcon name="arrow-right" :size="16" /></span>
          </div>
        </router-link>
      </div>

      <section class="how-strip card">
        <div class="how-item">
          <span class="how-num">01</span>
          <div>
            <h3>选择关卡</h3>
            <p>从入门难度开始，逐步建立准确率。</p>
          </div>
        </div>
        <div class="how-item">
          <span class="how-num">02</span>
          <div>
            <h3>专注输入</h3>
            <p>键盘高亮与指法提示帮你保持正确姿势。</p>
          </div>
        </div>
        <div class="how-item">
          <span class="how-num">03</span>
          <div>
            <h3>复盘成绩</h3>
            <p>速度、正确率与排名自动记录，持续进步。</p>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.head-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.category-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 28px;
  min-height: 258px;
  overflow: hidden;
}

.category-card::before {
  content: "";
  position: absolute;
  top: -90px;
  right: -70px;
  width: 240px;
  height: 240px;
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in srgb, var(--cat) 20%, transparent), transparent 70%);
  pointer-events: none;
  opacity: 0.9;
}

.cat-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.cat-icon {
  width: 50px;
  height: 50px;
  border-radius: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--cat);
  background: color-mix(in srgb, var(--cat) 13%, transparent);
  border: 1px solid color-mix(in srgb, var(--cat) 26%, transparent);
}

.cat-index {
  font-family: var(--font-display);
  font-size: 40px;
  line-height: 1;
  color: var(--index-ink);
}

.cat-body {
  margin-top: 26px;
  flex: 1;
}

.cat-body h2 {
  font-family: var(--font-display);
  font-size: 25px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.cat-sub {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--cat);
  letter-spacing: 0.05em;
}

.cat-desc {
  margin-top: 12px;
  font-size: 12.5px;
  line-height: 1.8;
  color: var(--muted);
  max-width: 400px;
}

.cat-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
}

.cat-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.cat-go {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--line);
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  transition: all 0.25s var(--ease);
}

.category-card:hover .cat-go {
  background: var(--cat, var(--text-soft));
  border-color: var(--cat, var(--line));
  color: #10131a;
  transform: translateX(2px);
}

.custom-card {
  --cat: var(--text-soft);
  border-style: dashed;
  background: var(--soft-bg);
}

.custom-card .cat-desc {
  max-width: 360px;
}

.how-strip {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin-top: 20px;
  padding: 8px;
}

.how-item {
  display: flex;
  gap: 16px;
  padding: 22px;
  border-right: 1px solid var(--line);
}

.how-item:last-child {
  border-right: 0;
}

.how-num {
  font-family: var(--font-display);
  font-size: 22px;
  color: var(--accent);
  line-height: 1.3;
}

.how-item h3 {
  font-size: 13.5px;
  font-weight: 600;
}

.how-item p {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--faint);
  line-height: 1.7;
}

@media (max-width: 900px) {
  .category-grid {
    grid-template-columns: 1fr;
  }
  .how-strip {
    grid-template-columns: 1fr;
  }
  .how-item {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }
  .how-item:last-child {
    border-bottom: 0;
  }
}

@media (max-width: 640px) {
  .category-card {
    padding: 22px;
    min-height: 0;
  }
}
</style>
