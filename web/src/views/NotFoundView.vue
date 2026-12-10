<script setup>
import AppIcon from '../components/AppIcon.vue';
</script>

<template>
  <main class="page not-found">
    <div class="container">
      <div class="nf-card card">
        <span class="nf-code">404</span>
        <h1 class="display">这一页，还没有被敲出来。</h1>
        <p>你访问的页面不存在，或者已经被移动。</p>
        <div class="nf-actions">
          <router-link class="btn btn-primary" to="/">回到首页</router-link>
          <router-link class="btn btn-ghost" to="/practice"><AppIcon name="keyboard" :size="15" /> 去练习</router-link>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.not-found {
  display: flex;
  align-items: center;
}

.nf-card {
  max-width: 560px;
  margin: 40px auto;
  padding: 60px 40px;
  text-align: center;
}

.nf-code {
  font-family: var(--font-mono);
  font-size: 80px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.05em;
  color: transparent;
  -webkit-text-stroke: 1px rgba(240, 179, 90, 0.45);
}

.nf-card h1 {
  margin-top: 22px;
  font-size: 28px;
}

.nf-card p {
  margin-top: 10px;
  font-size: 13px;
  color: var(--muted);
}

.nf-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 28px;
}
</style>
