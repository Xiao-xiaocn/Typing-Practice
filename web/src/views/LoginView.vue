<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppIcon from '../components/AppIcon.vue';
import AuthLayout from '../components/AuthLayout.vue';
import { useAuthStore } from '../stores/auth';
import { api, apiUrl } from '../api';
import { toast } from '../lib/toast';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const form = reactive({ email: '', password: '' });
const error = ref('');
const loading = ref(false);
const githubEnabled = ref(false);
const showPassword = ref(false);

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
  if (!form.email || !form.password) {
    error.value = '请填写邮箱和密码';
    return;
  }
  loading.value = true;
  try {
    await auth.login(form.email.trim(), form.password);
    toast(`欢迎回来，${auth.displayName}`);
    router.replace(String(route.query.redirect || '/practice'));
  } catch (err) {
    error.value = err.message || '登录失败';
  } finally {
    loading.value = false;
  }
}

function githubLogin() {
  if (!githubEnabled.value) {
    toast('GitHub 登录尚未配置，请使用邮箱登录', 'info');
    return;
  }
  window.location.href = apiUrl('/auth/github');
}
</script>

<template>
  <AuthLayout title="欢迎回来" subtitle="登录你的 KeyFlow 账号，继续积累每一次练习。">
    <form class="auth-form" @submit.prevent="submit">
      <div class="field">
        <label for="login-email">邮箱</label>
        <input
          id="login-email"
          v-model="form.email"
          class="input"
          type="email"
          autocomplete="email"
          placeholder="you@example.com"
        />
      </div>
      <div class="field">
        <label for="login-password">密码</label>
        <div class="password-wrap">
          <input
            id="login-password"
            v-model="form.password"
            class="input"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            placeholder="请输入密码"
          />
          <button class="pwd-toggle" type="button" :aria-label="showPassword ? '隐藏密码' : '显示密码'" @click="showPassword = !showPassword">
            <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
          </button>
        </div>
      </div>

      <div v-if="error" class="form-error">
        <AppIcon name="alert" :size="15" />
        {{ error }}
      </div>

      <button class="btn btn-primary btn-lg submit" type="submit" :disabled="loading">
        {{ loading ? '登录中…' : '登录' }}
      </button>
    </form>

    <div class="divider"><span>或</span></div>

    <button class="btn btn-ghost github-btn" type="button" @click="githubLogin">
      <AppIcon name="github" :size="17" />
      使用 GitHub 登录
    </button>

    <p class="switch">
      还没有账号？
      <router-link to="/register">免费注册</router-link>
    </p>
  </AuthLayout>
</template>

<style scoped>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.password-wrap {
  position: relative;
}

.password-wrap .input {
  padding-right: 44px;
}

.pwd-toggle {
  position: absolute;
  top: 50%;
  right: 10px;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--faint);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.pwd-toggle:hover {
  color: var(--text-soft);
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
</style>
