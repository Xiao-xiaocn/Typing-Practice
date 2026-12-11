<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppIcon from '../components/AppIcon.vue';
import AuthLayout from '../components/AuthLayout.vue';
import { useAuthStore } from '../stores/auth';
import { api, apiUrl } from '../api';
import { toast } from '../lib/toast';

const auth = useAuthStore();
const router = useRouter();

const form = reactive({ username: '', email: '', password: '', confirm: '' });
const error = ref('');
const loading = ref(false);
const githubEnabled = ref(false);

onMounted(async () => {
  try {
    const data = await api('/auth/github/status');
    githubEnabled.value = data.enabled;
  } catch {
    githubEnabled.value = false;
  }
});

async function submit() {
  error.value = '';
  if (form.username.trim().length < 2) {
    error.value = '用户名至少需要 2 个字符';
    return;
  }
  if (!form.email.trim()) {
    error.value = '请输入邮箱地址';
    return;
  }
  if (form.password.length < 6) {
    error.value = '密码至少需要 6 位';
    return;
  }
  if (form.password !== form.confirm) {
    error.value = '两次输入的密码不一致';
    return;
  }
  loading.value = true;
  try {
    const user = await auth.register({
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
    });
    toast(
      user.role === 'admin'
        ? '已创建管理员账号，开始你的第一次练习吧'
        : '注册成功，开始你的第一次练习吧'
    );
    router.replace('/practice');
  } catch (err) {
    error.value = err.message || '注册失败';
  } finally {
    loading.value = false;
  }
}

function githubLogin() {
  if (!githubEnabled.value) {
    toast('GitHub 登录尚未配置，请使用邮箱注册', 'info');
    return;
  }
  window.location.href = apiUrl('/auth/github');
}
</script>

<template>
  <AuthLayout title="创建账号" subtitle="免费使用全部练习体系，记录你的每一点进步。">
    <form class="auth-form" @submit.prevent="submit">
      <div class="field">
        <label for="reg-name">用户名</label>
        <input
          id="reg-name"
          v-model="form.username"
          class="input"
          type="text"
          autocomplete="nickname"
          placeholder="2-24 个字符"
          maxlength="24"
        />
      </div>
      <div class="field">
        <label for="reg-email">邮箱</label>
        <input
          id="reg-email"
          v-model="form.email"
          class="input"
          type="email"
          autocomplete="email"
          placeholder="you@example.com"
        />
      </div>
      <div class="grid">
        <div class="field">
          <label for="reg-password">密码</label>
          <input
            id="reg-password"
            v-model="form.password"
            class="input"
            type="password"
            autocomplete="new-password"
            placeholder="至少 6 位"
          />
        </div>
        <div class="field">
          <label for="reg-confirm">确认密码</label>
          <input
            id="reg-confirm"
            v-model="form.confirm"
            class="input"
            type="password"
            autocomplete="new-password"
            placeholder="再次输入"
          />
        </div>
      </div>

      <div v-if="error" class="form-error">
        <AppIcon name="alert" :size="15" />
        {{ error }}
      </div>

      <button class="btn btn-primary btn-lg submit" type="submit" :disabled="loading">
        {{ loading ? '创建中…' : '创建账号' }}
      </button>
    </form>

    <div class="divider"><span>或</span></div>

    <button class="btn btn-ghost github-btn" type="button" @click="githubLogin">
      <AppIcon name="github" :size="17" />
      使用 GitHub 注册
    </button>

    <p class="switch">
      已经有账号？
      <router-link to="/login">直接登录</router-link>
    </p>
  </AuthLayout>
</template>

<style scoped>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.submit {
  width: 100%;
  margin-top: 4px;
}

.divider {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 22px 0;
  color: var(--faint);
  font-size: 11.5px;
}

.divider::before,
.divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--line);
}

.github-btn {
  width: 100%;
  height: 46px;
}

.switch {
  margin-top: 24px;
  text-align: center;
  font-size: 13px;
  color: var(--muted);
}

.switch a {
  color: var(--accent);
  font-weight: 600;
}

.switch a:hover {
  text-decoration: underline;
}

@media (max-width: 520px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
