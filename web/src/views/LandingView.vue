<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import AppIcon from '../components/AppIcon.vue';
import KeyBoard from '../components/KeyBoard.vue';
import { api } from '../api';
import { FALLBACK_CATEGORIES } from '../lib/constants';

const categories = ref(FALLBACK_CATEGORIES);
const weekly = ref([]);
const demoText = 'the quick brown fox jumps over the lazy dog';

const demoIndex = ref(0);
let timer = null;

const demoNext = computed(() => demoText[demoIndex.value] || '');
const typedPart = computed(() => demoText.slice(0, demoIndex.value));
const restPart = computed(() => demoText.slice(demoIndex.value + 1));

function tick() {
  if (demoIndex.value >= demoText.length) {
    timer = window.setTimeout(() => {
      demoIndex.value = 0;
      tick();
    }, 1500);
    return;
  }
  demoIndex.value += 1;
  timer = window.setTimeout(tick, 140 + Math.random() * 90);
}

const totalLevels = computed(() =>
  categories.value.reduce((sum, item) => sum + (item.levelCount || 0), 0)
);

const shuangpinSamples = [
  { char: '时', pinyin: 'shi', code: 'ui' },
  { char: '间', pinyin: 'jian', code: 'jm' },
  { char: '双', pinyin: 'shuang', code: 'ul' },
  { char: '拼', pinyin: 'pin', code: 'pb' },
];

onMounted(async () => {
  tick();
  try {
    const data = await api('/categories');
    if (data.categories?.length) categories.value = data.categories;
  } catch {
    /* 使用内置展示数据 */
  }
  try {
    const data = await api('/leaderboard/weekly');
    weekly.value = data.board || [];
  } catch {
    weekly.value = [];
  }
});

onUnmounted(() => {
  if (timer) window.clearTimeout(timer);
});
</script>

<template>
  <main class="landing">
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy fade-up">
          <span class="eyebrow">Typing Studio · 中文友好</span>
          <h1 class="display">让指尖，<em>跟上思绪</em>。</h1>
          <p class="lead">
            从键位指法到中文双拼，从英文长文到真实代码。
            KeyFlow 用清晰的关卡、实时的键盘高亮与可追踪的练习计划，
            把「打字快一点」变成每天可完成的进步。
          </p>
          <div class="hero-cta">
            <router-link class="btn btn-primary btn-lg" to="/practice">
              开始练习 <AppIcon name="arrow-right" :size="17" />
            </router-link>
            <router-link class="btn btn-ghost btn-lg" to="/leaderboard">查看排行榜</router-link>
          </div>
          <div class="hero-meta">
            <span><b>5</b> 大练习体系</span>
            <i></i>
            <span><b>{{ totalLevels || 96 }}</b> 个内置关卡</span>
            <i></i>
            <span><b>免费</b> 使用</span>
          </div>
        </div>

        <div class="hero-visual fade-up d2">
          <div class="float-chip chip-speed">
            <span class="chip-icon"><AppIcon name="chart" :size="16" /></span>
            <div><b>92</b><small>平均 WPM</small></div>
          </div>
          <div class="float-chip chip-streak">
            <span class="chip-icon"><AppIcon name="flame" :size="16" /></span>
            <div><b>12 天</b><small>连续练习</small></div>
          </div>

          <div class="demo-card card">
            <div class="demo-head">
              <span class="dots"><i></i><i></i><i></i></span>
              <span class="demo-tag">LIVE · KEY HINT</span>
              <span class="demo-lang">EN</span>
            </div>
            <div class="demo-text">
              <span class="typed">{{ typedPart }}</span><span class="current">{{ demoText[demoIndex] }}</span><span class="rest">{{ restPart }}</span>
            </div>
            <div class="demo-stats">
              <span><b>86</b> WPM</span>
              <span><b>99.2%</b> 正确率</span>
              <span class="finger-stat"><i></i>左手食指</span>
            </div>
            <KeyBoard :next-char="demoNext" compact :finger-hints="true" />
            <div class="demo-foot">
              <span>键盘高亮</span><i></i><span>指法提示</span><i></i><span>音效反馈</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="stat-band">
      <div class="container stat-grid">
        <div class="stat-item">
          <span class="stat-num">5</span>
          <span class="stat-label">练习体系，从易到难</span>
        </div>
        <div class="stat-item">
          <span class="stat-num">{{ totalLevels || 96 }}</span>
          <span class="stat-label">内置关卡持续更新</span>
        </div>
        <div class="stat-item">
          <span class="stat-num">6</span>
          <span class="stat-label">编程语言代码练习</span>
        </div>
        <div class="stat-item">
          <span class="stat-num">3</span>
          <span class="stat-label">数据库支持自由切换</span>
        </div>
      </div>
    </section>

    <section class="section" id="systems">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Practice Systems</span>
            <h2 class="display">五条路径，<br />找到你的节奏。</h2>
          </div>
          <p class="section-desc">
            每个体系都拆分为多个关卡，从入门到挑战循序渐进。
            不知道从哪开始？先完成键位练习的基准关卡。
          </p>
        </div>

        <div class="systems-grid">
          <router-link
            v-for="(cat, index) in categories"
            :key="cat.id"
            class="system-card card card-hover"
            :style="{ '--cat': cat.accent }"
            :to="`/practice/${cat.id}`"
          >
            <div class="system-top">
              <span class="system-icon"><AppIcon :name="cat.icon" :size="22" /></span>
              <span class="system-index">{{ String(index + 1).padStart(2, '0') }}</span>
            </div>
            <h3>{{ cat.name }}</h3>
            <p class="system-sub">{{ cat.subtitle }}</p>
            <p class="system-desc">{{ cat.description }}</p>
            <div class="system-foot">
              <span class="badge">{{ cat.levelCount }} 个关卡</span>
              <span class="system-go"><AppIcon name="arrow-right" :size="16" /></span>
            </div>
          </router-link>

          <router-link class="system-card custom-tile card card-hover" to="/custom">
            <div class="system-top">
              <span class="system-icon"><AppIcon name="upload" :size="22" /></span>
              <span class="system-index">+</span>
            </div>
            <h3>自定义文章</h3>
            <p class="system-sub">导入任何你喜欢的文本</p>
            <p class="system-desc">粘贴一篇文章、一段代码或一首诗，立即生成属于你的练习。</p>
            <div class="system-foot">
              <span class="badge">个人题库</span>
              <span class="system-go"><AppIcon name="arrow-right" :size="16" /></span>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <section class="section features">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Built For Speed</span>
            <h2 class="display">为速度而生的细节。</h2>
          </div>
          <p class="section-desc">
            高亮、编码提示、指法配色与练习计划，所有细节都只为一件事：让你更快地形成肌肉记忆。
          </p>
        </div>

        <div class="bento">
          <article class="bento-card span-7 keyboard-feature card">
            <div class="bento-copy">
              <span class="bento-tag"><AppIcon name="keyboard" :size="14" /> 键位高亮</span>
              <h3>下一个键，提前看见。</h3>
              <p>实时高亮待敲击的按键，可开启指法配色提示；大小写与符号会自动映射到对应键位。</p>
            </div>
            <KeyBoard next-char="f" compact :finger-hints="true" />
            <div class="bento-note">指法提示、键盘显示与音效均可随时开关。</div>
          </article>

          <article class="bento-card span-5 shuangpin-feature card">
            <span class="bento-tag"><AppIcon name="shuangpin" :size="14" /> 小鹤双拼</span>
            <h3>每一码，都有依据。</h3>
            <p>汉字上方展示拼音，下方展示双拼编码，键盘同步高亮下一键。</p>
            <div class="sp-samples">
              <div v-for="item in shuangpinSamples" :key="item.char" class="sp-sample">
                <span class="sp-py">{{ item.pinyin }}</span>
                <span class="sp-ch">{{ item.char }}</span>
                <span class="sp-code">{{ item.code }}</span>
              </div>
            </div>
          </article>

          <article class="bento-card span-5 plan-feature card">
            <span class="bento-tag"><AppIcon name="calendar" :size="14" /> 练习计划</span>
            <h3>把热情，变成习惯。</h3>
            <p>为任意关卡设定目标次数，进度自动追踪。</p>
            <div class="plan-preview">
              <div class="plan-row">
                <span>键位 · 基准键位</span><span class="plan-count">5 / 5</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width: 100%"></div></div>
              <div class="plan-row">
                <span>英文 · 常用词汇</span><span class="plan-count">3 / 5</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width: 60%"></div></div>
              <div class="plan-row">
                <span>双拼 · 静夜思</span><span class="plan-count">1 / 3</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width: 33%"></div></div>
            </div>
          </article>

          <article class="bento-card span-4 board-feature card">
            <span class="bento-tag"><AppIcon name="trophy" :size="14" /> 排行榜</span>
            <h3>和所有人一起变快。</h3>
            <div v-if="weekly.length" class="mini-board">
              <div v-for="row in weekly.slice(0, 3)" :key="row.rank" class="mini-row">
                <span class="mini-rank">{{ row.rank }}</span>
                <span class="mini-name">{{ row.username }}</span>
                <span class="mini-score">{{ row.score }}<small>WPM</small></span>
              </div>
            </div>
            <div v-else class="board-empty">
              <p>本周排行榜虚位以待，完成一次练习即可留下成绩。</p>
            </div>
            <router-link class="bento-link" to="/leaderboard">
              查看完整排行榜 <AppIcon name="arrow-right" :size="14" />
            </router-link>
          </article>

          <article class="bento-card span-3 custom-feature card">
            <span class="bento-tag"><AppIcon name="book" :size="14" /> 自定义</span>
            <h3>你的文章，<br />也能成为关卡。</h3>
            <div class="drop-mock">
              <AppIcon name="upload" :size="18" />
              <span>粘贴文本导入</span>
            </div>
            <router-link class="bento-link" to="/custom">
              导入文章 <AppIcon name="arrow-right" :size="14" />
            </router-link>
          </article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="cta-panel">
          <div class="cta-keys" aria-hidden="true">
            <span>K</span><span>E</span><span>Y</span><span>F</span><span>L</span><span>O</span><span>W</span>
          </div>
          <span class="eyebrow">Start Today</span>
          <h2 class="display">每天十分钟，<br />让双手比思绪更快一步。</h2>
          <p>免费注册，保存练习成绩、加入排行榜，并创建属于你的练习计划。</p>
          <div class="cta-actions">
            <router-link class="btn btn-primary btn-lg" to="/register">
              免费创建账号 <AppIcon name="arrow-right" :size="17" />
            </router-link>
            <router-link class="btn btn-ghost btn-lg" to="/practice">先随便练练</router-link>
          </div>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <img class="logo" :src="'/logo.svg'" alt="" width="34" height="34" draggable="false" />
          <div>
            <strong>KeyFlow 键流</strong>
            <p>让每一次敲击，都算数。</p>
          </div>
        </div>
        <nav class="footer-links">
          <router-link to="/practice">练习</router-link>
          <router-link to="/leaderboard">排行榜</router-link>
          <router-link to="/plans">练习计划</router-link>
          <router-link to="/login">登录</router-link>
        </nav>
        <p class="footer-copy">© 2026 KeyFlow · Vue 3 + Node.js 构建</p>
      </div>
    </footer>
  </main>
</template>

<style scoped>
.landing {
  overflow-x: hidden;
}

.hero {
  padding: calc(var(--nav-height) + 84px) 0 70px;
  position: relative;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.02fr 0.98fr;
  align-items: center;
  gap: 64px;
}

.hero-copy h1 {
  margin-top: 22px;
  font-size: clamp(46px, 6vw, 78px);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.08;
}

.hero-copy h1 em {
  font-style: italic;
  color: var(--accent);
  position: relative;
  white-space: nowrap;
}

.hero-copy h1 em::after {
  content: "";
  position: absolute;
  left: 2%;
  right: 2%;
  bottom: 6px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(240, 179, 90, 0.5), transparent);
}

.lead {
  margin-top: 24px;
  max-width: 500px;
  font-size: 15px;
  line-height: 1.9;
  color: var(--muted);
}

.hero-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 34px;
}

.hero-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 40px;
  font-size: 12.5px;
  color: var(--faint);
}

.hero-meta b {
  color: var(--text-soft);
  font-family: var(--font-mono);
  font-size: 13.5px;
  margin-right: 3px;
}

.hero-meta i {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--line-strong);
}

.hero-visual {
  position: relative;
}

.demo-card {
  position: relative;
  z-index: 1;
  padding: 20px;
  transform: rotate(-1.2deg);
  transition: transform 0.5s var(--ease);
  background: linear-gradient(180deg, var(--demo-bg-1), var(--demo-bg-2));
}

.demo-card:hover {
  transform: rotate(0deg);
}

.demo-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 4px 16px;
}

.dots {
  display: inline-flex;
  gap: 5px;
}

.dots i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
}

.dots i:first-child { background: #ff8b7e; }
.dots i:nth-child(2) { background: #f0b35a; }
.dots i:nth-child(3) { background: #63d8b6; }

.demo-tag {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: var(--faint);
}

.demo-lang {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--accent);
  border: 1px solid rgba(240, 179, 90, 0.25);
  background: var(--accent-soft);
  border-radius: 5px;
  padding: 2px 7px;
}

.demo-text {
  font-family: var(--font-mono);
  font-size: 14.5px;
  line-height: 1.9;
  min-height: 78px;
  padding: 14px 16px;
  border-radius: 10px;
  background: var(--demo-code-bg);
  border: 1px solid var(--line);
  color: var(--faint);
  word-break: break-word;
}

.demo-text .typed {
  color: var(--text-soft);
}

.demo-text .current {
  color: var(--accent-strong);
  background: rgba(240, 179, 90, 0.12);
  box-shadow: inset 0 -2px 0 rgba(240, 179, 90, 0.8);
  border-radius: 2px;
}

.demo-stats {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 14px 6px 16px;
  font-size: 10.5px;
  color: var(--faint);
}

.demo-stats b {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-soft);
  margin-right: 3px;
}

.finger-stat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

.finger-stat i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--blue);
}

.demo-foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding-top: 14px;
  font-size: 10px;
  color: var(--faint);
}

.demo-foot i {
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: var(--line-strong);
}

.float-chip {
  position: absolute;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 14px;
  background: var(--float-bg);
  border: 1px solid var(--line-strong);
  box-shadow: var(--shadow-pop);
  backdrop-filter: blur(10px);
}

.float-chip b {
  display: block;
  font-family: var(--font-mono);
  font-size: 15px;
  line-height: 1.2;
}

.float-chip small {
  font-size: 9.5px;
  color: var(--faint);
}

.chip-icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-soft);
  color: var(--accent);
}

.chip-speed {
  top: -22px;
  right: -14px;
  animation: floatY 5s ease-in-out infinite;
}

.chip-streak {
  bottom: -20px;
  left: -26px;
  animation: floatY 6s ease-in-out infinite reverse;
}

.chip-streak .chip-icon {
  background: var(--coral-soft);
  color: var(--coral);
}

@keyframes floatY {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-7px); }
}

.stat-band {
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  background: var(--soft-bg);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}

.stat-item {
  padding: 30px 24px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  border-right: 1px solid var(--line);
}

.stat-item:first-child {
  border-left: 1px solid var(--line);
}

.stat-num {
  font-family: var(--font-display);
  font-size: 34px;
  line-height: 1.1;
  color: var(--text);
}

.stat-label {
  font-size: 11.5px;
  color: var(--faint);
}

.section {
  padding: 100px 0;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 40px;
  margin-bottom: 44px;
}

.section-head h2 {
  margin-top: 14px;
  font-size: clamp(30px, 4vw, 46px);
  line-height: 1.18;
  letter-spacing: -0.02em;
}

.section-desc {
  max-width: 380px;
  font-size: 13.5px;
  line-height: 1.9;
  color: var(--muted);
  padding-bottom: 6px;
}

.systems-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.system-card {
  position: relative;
  padding: 26px 24px 20px;
  display: flex;
  flex-direction: column;
  min-height: 232px;
  overflow: hidden;
}

.system-card::before {
  content: "";
  position: absolute;
  top: -70px;
  right: -60px;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in srgb, var(--cat) 18%, transparent), transparent 70%);
  opacity: 0;
  transition: opacity 0.4s var(--ease);
  pointer-events: none;
}

.system-card:hover::before {
  opacity: 1;
}

.system-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.system-icon {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--cat);
  background: color-mix(in srgb, var(--cat) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--cat) 24%, transparent);
}

.system-index {
  font-family: var(--font-display);
  font-size: 26px;
  color: var(--index-ink);
  line-height: 1;
}

.system-card h3 {
  margin-top: 22px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.system-sub {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--cat);
  letter-spacing: 0.04em;
}

.system-desc {
  margin-top: 12px;
  font-size: 12.5px;
  line-height: 1.8;
  color: var(--muted);
  flex: 1;
}

.system-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.system-go {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  color: var(--muted);
  transition: all 0.25s var(--ease);
}

.system-card:hover .system-go {
  background: var(--cat);
  border-color: var(--cat);
  color: #10131a;
  transform: translateX(2px);
}

.custom-tile {
  --cat: var(--text-soft);
  border-style: dashed;
  background: var(--soft-bg);
}

.features .section-head h2 {
  font-size: clamp(30px, 3.6vw, 42px);
}

.bento {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 16px;
}

.bento-card {
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}

.span-7 { grid-column: span 7; }
.span-5 { grid-column: span 5; }
.span-4 { grid-column: span 4; }
.span-3 { grid-column: span 3; }

.bento-tag {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  color: var(--accent);
  letter-spacing: 0.08em;
}

.bento-card h3 {
  font-family: var(--font-display);
  font-size: 25px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.bento-card p {
  font-size: 12.5px;
  line-height: 1.8;
  color: var(--muted);
}

.keyboard-feature {
  gap: 18px;
}

.keyboard-feature .bento-copy {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.keyboard-feature .bento-copy p {
  max-width: 480px;
}

.bento-note {
  font-size: 10.5px;
  color: var(--faint);
  text-align: center;
}

.sp-samples {
  display: flex;
  gap: 10px;
  margin-top: auto;
}

.sp-sample {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 12px 6px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--violet-soft);
}

.sp-py {
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--faint);
}

.sp-ch {
  font-family: var(--font-display);
  font-size: 24px;
  color: var(--text-soft);
}

.sp-code {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--violet);
  letter-spacing: 0.1em;
}

.plan-preview {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-top: auto;
}

.plan-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--text-soft);
}

.plan-count {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--faint);
}

.mini-board {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 4px;
}

.mini-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 9px;
  background: var(--soft-bg);
  font-size: 12px;
}

.mini-rank {
  width: 17px;
  height: 17px;
  border-radius: 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 9.5px;
  background: var(--surface-3);
  color: var(--muted);
}

.mini-row:first-child .mini-rank {
  background: var(--accent-soft);
  color: var(--accent);
}

.mini-name {
  flex: 1;
  color: var(--text-soft);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-score {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent);
}

.mini-score small {
  font-size: 8.5px;
  color: var(--faint);
  margin-left: 2px;
}

.board-empty p {
  font-size: 11.5px;
  color: var(--faint);
  padding: 8px 0;
}

.bento-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  font-size: 11.5px;
  color: var(--text-soft);
  transition: color 0.2s ease;
}

.bento-link:hover {
  color: var(--accent);
}

.drop-mock {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 18px 10px;
  border-radius: 12px;
  border: 1px dashed var(--line-strong);
  color: var(--faint);
  font-size: 11px;
  margin-top: auto;
}

.custom-feature h3 {
  font-size: 21px;
}

.cta-panel {
  position: relative;
  padding: 74px 48px;
  border-radius: var(--radius-xl);
  border: 1px solid rgba(240, 179, 90, 0.18);
  background:
    radial-gradient(600px 300px at 50% 0%, var(--accent-soft), transparent 70%),
    linear-gradient(180deg, var(--cta-bg-1), var(--cta-bg-2));
  text-align: center;
  overflow: hidden;
}

.cta-panel h2 {
  margin-top: 16px;
  font-size: clamp(32px, 4.4vw, 50px);
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.cta-panel p {
  margin: 18px auto 0;
  max-width: 460px;
  font-size: 13.5px;
  color: var(--muted);
}

.cta-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
}

.cta-keys {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 30px;
  opacity: 0.55;
}

.cta-keys span {
  width: 34px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  border: 1px solid var(--key-border);
  background: linear-gradient(180deg, var(--key-bg-1), var(--key-bg-2));
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--key-ink);
  box-shadow: var(--key-shadow);
}

.cta-keys span:nth-child(4) {
  color: var(--accent);
  border-color: rgba(240, 179, 90, 0.4);
}

.footer {
  border-top: 1px solid var(--line);
  padding: 40px 0;
}

.footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 34px;
  height: 34px;
  flex: none;
  display: block;
  filter: drop-shadow(0 5px 14px rgba(240, 179, 90, 0.3));
}

.footer-brand strong {
  font-size: 13.5px;
}

.footer-brand p {
  font-size: 11px;
  color: var(--faint);
  margin-top: 1px;
}

.footer-links {
  display: flex;
  gap: 22px;
  font-size: 12.5px;
  color: var(--muted);
}

.footer-links a:hover {
  color: var(--text);
}

.footer-copy {
  font-size: 11px;
  color: var(--faint);
}

@media (max-width: 1080px) {
  .hero-grid {
    gap: 40px;
  }
  .span-7, .span-5 { grid-column: span 6; }
  .span-4 { grid-column: span 6; }
  .span-3 { grid-column: span 6; }
  .chip-speed { right: 0; }
  .chip-streak { left: 0; }
}

@media (max-width: 900px) {
  .hero {
    padding-top: calc(var(--nav-height) + 56px);
  }
  .hero-grid {
    grid-template-columns: 1fr;
  }
  .hero-visual {
    max-width: 600px;
  }
  .hero-copy h1 {
    font-size: clamp(42px, 9vw, 64px);
  }
  .systems-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .stat-item:nth-child(2) {
    border-right: 0;
  }
  .stat-item:nth-child(1),
  .stat-item:nth-child(2) {
    border-bottom: 1px solid var(--line);
  }
  .section {
    padding: 76px 0;
  }
  .section-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
  }
}

@media (max-width: 640px) {
  .hero {
    padding-bottom: 40px;
  }
  .chip-speed {
    right: 4px;
    top: -18px;
  }
  .chip-streak {
    left: 4px;
    bottom: -16px;
  }
  .systems-grid {
    grid-template-columns: 1fr;
  }
  .bento {
    grid-template-columns: 1fr;
  }
  .span-7, .span-5, .span-4, .span-3 {
    grid-column: span 1;
  }
  .cta-panel {
    padding: 50px 22px;
  }
  .footer-inner {
    flex-direction: column;
    align-items: flex-start;
  }
  .footer-links {
    flex-wrap: wrap;
  }
  .stat-item {
    padding: 22px 18px;
  }
}
</style>
