<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppIcon from '../components/AppIcon.vue';
import { useAuthStore } from '../stores/auth';
import { toast } from '../lib/toast';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const error = ref('');
const loading = ref(true);

const errorMessages = {
  github_unconfigured: 'GitHub 登录尚未配置。请在服务端 .env 中填写 GITHUB_CLIENT_ID 与 GITHUB_CLIENT_SECRET。',
  github_denied: '你取消了 GitHub 授权。',
  invalid_state: '登录状态校验失败，请重新尝试。',
  github_token_failed: 'GitHub 授权失败，请稍后重试。',
  github_user_failed: '无法读取 GitHub 账号信息，请稍后重试。',
  github_failed: 'GitHub 登录出现异常，请稍后重试。',
  email_exists: '该邮箱已用于本地账号，请使用邮箱和密码登录。',
  account_banned: '该账号已被停用，请联系管理员。',
};

onMounted(async () => {
  const { token, error: errCode } = route.query;
  if (errCode) {
    error.value = errorMessages[String(errCode)] || '登录失败，请重新尝试。';
    loading.value = false;
    return;
  }
  if (!token) {
    error.value = '缺少登录凭证，请重新登录。';
    loading.value = false;
    return;
  }
  try {
    const user = await auth.completeLogin(String(token));
    toast(`欢迎，${user.username}`);
    router.replace('/practice');
  } catch (err) {
    error.value = err.message || '登录失败，请重新尝试。';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="callback-page">
    <div class="callback-card card">
      <template v-if="loading">
        <span class="spinner"></span>
        <h1 class="display">正在登录…</h1>
        <p>正在验证你的账号，请稍候。</p>
      </template>
      <template v-else>
        <span class="error-icon"><AppIcon name="alert" :size="24" /></span>
        <h1 class="display">登录未完成</h1>
        <p>{{ error }}</p>
        <div class="actions">
          <router-link class="btn btn-primary" to="/login">返回登录</router-link>
          <router-link class="btn btn-ghost" to="/">回到首页</router-link>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.callback-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--nav-height) + 40px) 24px 60px;
}

.callback-card {
  width: 100%;
  max-width: 440px;
  padding: 44px 36px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
}

.callback-card h1 {
  font-size: 26px;
  margin-top: 6px;
}

.callback-card p {
  font-size: 13px;
  color: var(--muted);
  line-height: 1.8;
}

.error-icon {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--coral-soft);
  color: var(--coral);
  border: 1px solid rgba(255, 139, 126, 0.25);
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}
</style>
