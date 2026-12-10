<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
});
</script>

<template>
  <div class="auth-page">
    <div class="auth-card card">
      <aside class="auth-aside">
        <div class="aside-inner">
          <router-link class="brand" to="/">
            <img class="logo" :src="'/logo.svg'" alt="" width="32" height="32" draggable="false" />
            <span class="brand-name">KeyFlow <em>键流</em></span>
          </router-link>
          <h2 class="display aside-title">让指尖，<br /><span>跟上思绪。</span></h2>
          <p class="aside-desc">
            五大练习体系与实时指法提示，把每一次敲击都变成可积累的进步。
          </p>
          <ul class="aside-list">
            <li><span class="dot"></span>键位、英文、中文与编程语言关卡</li>
            <li><span class="dot"></span>小鹤双拼编码与按键高亮提示</li>
            <li><span class="dot"></span>成绩记录、练习计划与排行榜</li>
          </ul>
          <div class="keycaps" aria-hidden="true">
            <span class="cap cap-a">K</span>
            <span class="cap cap-b">E</span>
            <span class="cap cap-c">Y</span>
            <span class="cap cap-d">F</span>
            <span class="cap cap-e">low</span>
          </div>
          <p class="aside-quote">“速度来自准确，准确来自专注。”</p>
        </div>
      </aside>

      <section class="auth-main">
        <div class="main-inner">
          <router-link class="back-home" to="/">
            <span>←</span> 返回首页
          </router-link>
          <h1 class="display">{{ title }}</h1>
          <p v-if="subtitle" class="auth-sub">{{ subtitle }}</p>
          <slot />
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--nav-height) + 40px) 24px 60px;
}

.auth-card {
  width: 100%;
  max-width: 1020px;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  overflow: hidden;
  border-radius: var(--radius-xl);
}

.auth-aside {
  position: relative;
  padding: 46px 44px;
  background:
    radial-gradient(420px 280px at 15% 0%, var(--glow-warm), transparent 65%),
    radial-gradient(360px 300px at 100% 100%, var(--glow-cool), transparent 60%),
    var(--auth-aside-bg);
  border-right: 1px solid var(--line);
  display: flex;
  align-items: center;
}

.aside-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  min-height: 100%;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.logo {
  width: 32px;
  height: 32px;
  flex: none;
  display: block;
  filter: drop-shadow(0 5px 14px rgba(240, 179, 90, 0.3));
}

.brand-name {
  font-size: 15px;
  font-weight: 700;
}

.brand-name em {
  font-style: normal;
  font-size: 10.5px;
  color: var(--faint);
  letter-spacing: 0.2em;
  margin-left: 4px;
}

.aside-title {
  margin-top: 54px;
  font-size: clamp(30px, 3.2vw, 42px);
  font-weight: 600;
  line-height: 1.28;
  letter-spacing: -0.01em;
}

.aside-title span {
  color: var(--accent);
  font-style: italic;
}

.aside-desc {
  margin-top: 16px;
  font-size: 13.5px;
  color: var(--muted);
  line-height: 1.8;
  max-width: 320px;
}

.aside-list {
  list-style: none;
  padding: 0;
  margin: 28px 0 0;
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.aside-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12.5px;
  color: var(--text-soft);
}

.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 8px rgba(240, 179, 90, 0.7);
  flex: none;
}

.keycaps {
  position: relative;
  width: 100%;
  height: 90px;
  margin-top: 38px;
}

.cap {
  position: absolute;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 1px solid var(--key-border);
  background: linear-gradient(180deg, var(--key-bg-1), var(--key-bg-2));
  box-shadow: var(--key-shadow);
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--key-ink);
}

.cap-a { width: 46px; height: 44px; left: 2%; top: 18px; transform: rotate(-6deg); font-size: 16px; }
.cap-b { width: 46px; height: 44px; left: 19%; top: 40px; transform: rotate(4deg); font-size: 16px; }
.cap-c { width: 46px; height: 44px; left: 36%; top: 10px; transform: rotate(-3deg); font-size: 16px; }
.cap-d { width: 46px; height: 44px; left: 53%; top: 34px; transform: rotate(7deg); font-size: 16px; color: var(--accent); border-color: rgba(240, 179, 90, 0.4); }
.cap-e { width: 62px; height: 44px; left: 71%; top: 14px; transform: rotate(-4deg); font-size: 10.5px; color: var(--faint); font-family: var(--font-sans); }

.aside-quote {
  margin-top: auto;
  padding-top: 28px;
  font-family: var(--font-display);
  font-style: italic;
  font-size: 13.5px;
  color: var(--faint);
}

.auth-main {
  display: flex;
  align-items: center;
  background: var(--surface);
}

.main-inner {
  width: 100%;
  padding: 48px 46px;
}

.back-home {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--faint);
  transition: color 0.2s ease;
}

.back-home:hover {
  color: var(--text-soft);
}

.main-inner h1 {
  margin-top: 22px;
  font-size: clamp(28px, 3vw, 36px);
}

.auth-sub {
  margin-top: 8px;
  font-size: 13px;
  color: var(--muted);
  margin-bottom: 26px;
}

@media (max-width: 880px) {
  .auth-card {
    grid-template-columns: 1fr;
    max-width: 480px;
  }
  .auth-aside {
    display: none;
  }
  .main-inner {
    padding: 36px 28px;
  }
}

@media (max-width: 640px) {
  .auth-page {
    padding: calc(var(--nav-height) + 20px) 16px 40px;
  }
}
</style>
