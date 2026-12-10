import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from './stores/auth';

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('./views/LandingView.vue'),
    meta: { title: '让指尖跟上思绪' },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('./views/LoginView.vue'),
    meta: { title: '登录' },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('./views/RegisterView.vue'),
    meta: { title: '注册' },
  },
  {
    path: '/auth/callback',
    name: 'auth-callback',
    component: () => import('./views/AuthCallbackView.vue'),
    meta: { title: '登录中' },
  },
  {
    path: '/practice',
    name: 'practice-home',
    component: () => import('./views/PracticeHomeView.vue'),
    meta: { title: '练习体系' },
  },
  {
    path: '/practice/:category',
    name: 'category',
    component: () => import('./views/CategoryView.vue'),
    meta: { title: '关卡列表' },
  },
  {
    path: '/practice/:category/:levelId',
    name: 'practice',
    component: () => import('./views/PracticeView.vue'),
    meta: { title: '打字练习' },
  },
  {
    path: '/custom/practice/:id',
    name: 'custom-practice',
    component: () => import('./views/PracticeView.vue'),
    meta: { title: '自定义练习', requiresAuth: true },
  },
  {
    path: '/custom',
    name: 'custom',
    component: () => import('./views/CustomTextsView.vue'),
    meta: { title: '自定义文章', requiresAuth: true },
  },
  {
    path: '/plans',
    name: 'plans',
    component: () => import('./views/PlansView.vue'),
    meta: { title: '练习计划', requiresAuth: true },
  },
  {
    path: '/leaderboard',
    name: 'leaderboard',
    component: () => import('./views/LeaderboardView.vue'),
    meta: { title: '排行榜' },
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('./views/ProfileView.vue'),
    meta: { title: '个人中心', requiresAuth: true },
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('./views/AdminView.vue'),
    meta: { title: '管理后台', requiresAuth: true, requiresAdmin: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('./views/NotFoundView.vue'),
    meta: { title: '页面不存在' },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, behavior: 'smooth' };
    return { top: 0 };
  },
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (!auth.ready) await auth.init();

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { path: '/login', query: { redirect: to.fullPath } };
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return { path: auth.isLoggedIn ? '/practice' : '/login', query: { redirect: to.fullPath } };
  }
  return true;
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · KeyFlow 键流` : 'KeyFlow 键流 · 打字练习';
});

export default router;
