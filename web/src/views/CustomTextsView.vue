<script setup>
import { onMounted, reactive, ref } from 'vue';
import AppIcon from '../components/AppIcon.vue';
import AppModal from '../components/AppModal.vue';
import { api } from '../api';
import { toast } from '../lib/toast';
import { formatDate } from '../lib/format';

const texts = ref([]);
const loading = ref(true);
const modalOpen = ref(false);
const saving = ref(false);
const editingId = ref(null);
const deleteTarget = ref(null);

const form = reactive({ title: '', content: '', language: 'auto' });

const languageLabels = {
  chinese: '中文',
  english: '英文',
  code: '代码',
  auto: '自动识别',
};

async function load() {
  loading.value = true;
  try {
    const data = await api('/texts');
    texts.value = data.texts || [];
  } catch (err) {
    toast(err.message || '加载文章失败', 'error');
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingId.value = null;
  form.title = '';
  form.content = '';
  form.language = 'auto';
  modalOpen.value = true;
}

async function openEdit(item) {
  try {
    const data = await api(`/texts/${item.id}`);
    editingId.value = item.id;
    form.title = data.text.title;
    form.content = data.text.content;
    form.language = data.text.language;
    modalOpen.value = true;
  } catch (err) {
    toast(err.message || '读取文章失败', 'error');
  }
}

async function save() {
  if (!form.title.trim()) {
    toast('请填写文章标题', 'error');
    return;
  }
  if (form.content.trim().length < 10) {
    toast('文章内容至少需要 10 个字符', 'error');
    return;
  }
  saving.value = true;
  try {
    const payload = {
      title: form.title.trim(),
      content: form.content.trim(),
      language: form.language === 'auto' ? undefined : form.language,
    };
    if (editingId.value) {
      await api(`/texts/${editingId.value}`, { method: 'PUT', body: payload });
      toast('文章已更新');
    } else {
      await api('/texts', { method: 'POST', body: payload });
      toast('文章导入成功');
    }
    modalOpen.value = false;
    await load();
  } catch (err) {
    toast(err.message || '保存失败', 'error');
  } finally {
    saving.value = false;
  }
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  try {
    await api(`/texts/${deleteTarget.value.id}`, { method: 'DELETE' });
    toast('文章已删除');
    deleteTarget.value = null;
    await load();
  } catch (err) {
    toast(err.message || '删除失败', 'error');
  }
}

onMounted(load);
</script>

<template>
  <main class="page">
    <div class="container">
      <header class="page-head">
        <div>
          <span class="eyebrow">Your Library</span>
          <h1>自定义文章</h1>
          <p>导入任意文本，系统会自动识别中文、英文或代码，并立即生成专属练习。</p>
        </div>
        <button class="btn btn-primary" type="button" @click="openCreate">
          <AppIcon name="plus" :size="16" /> 导入文章
        </button>
      </header>

      <div class="hint-strip card">
        <span class="hint-icon"><AppIcon name="book" :size="18" /></span>
        <p>支持最多 20,000 字。中文文本会使用输入法模式，英文与代码自动切换为直打模式并参与速度统计。</p>
        <span class="hint-tag">{{ texts.length }} 篇文章</span>
      </div>

      <div v-if="loading" class="page-loading"><span class="spinner"></span>正在加载文章…</div>

      <div v-else-if="texts.length" class="text-grid">
        <article v-for="item in texts" :key="item.id" class="text-card card card-hover">
          <div class="text-top">
            <div class="text-badges">
              <span class="badge badge-accent">{{ languageLabels[item.language] || item.language }}</span>
              <span class="badge">{{ item.chars }} 字</span>
            </div>
            <div class="text-actions">
              <button class="icon-btn" type="button" title="编辑" @click="openEdit(item)">
                <AppIcon name="edit" :size="15" />
              </button>
              <button class="icon-btn danger" type="button" title="删除" @click="deleteTarget = item">
                <AppIcon name="trash" :size="15" />
              </button>
            </div>
          </div>
          <h2>{{ item.title }}</h2>
          <p class="text-preview">{{ item.preview }}…</p>
          <div class="text-foot">
            <span class="text-date">更新于 {{ formatDate(item.updatedAt) }}</span>
            <router-link class="btn btn-primary btn-sm" :to="`/custom/practice/${item.id}`">
              开始练习 <AppIcon name="arrow-right" :size="14" />
            </router-link>
          </div>
        </article>
      </div>

      <div v-else class="empty">
        <span class="empty-icon"><AppIcon name="upload" :size="22" /></span>
        <h3>还没有自定义文章</h3>
        <p>粘贴一段你喜欢的文字、一首诗或一段代码，把它们变成专属关卡。</p>
        <button class="btn btn-primary" type="button" @click="openCreate">
          <AppIcon name="plus" :size="16" /> 导入第一篇文章
        </button>
      </div>
    </div>

    <AppModal
      :open="modalOpen"
      :title="editingId ? '编辑文章' : '导入文章'"
      width="600px"
      @close="modalOpen = false"
    >
      <div class="field">
        <label for="text-title">标题</label>
        <input
          id="text-title"
          v-model="form.title"
          class="input"
          type="text"
          maxlength="80"
          placeholder="例如：晨间英文短诗"
        />
      </div>
      <div class="field">
        <label for="text-lang">内容类型</label>
        <select id="text-lang" v-model="form.language" class="select">
          <option value="auto">自动识别</option>
          <option value="chinese">中文</option>
          <option value="english">英文</option>
          <option value="code">代码</option>
        </select>
      </div>
      <div class="field">
        <label for="text-content">正文</label>
        <textarea
          id="text-content"
          v-model="form.content"
          class="textarea content-area"
          maxlength="20000"
          placeholder="在此粘贴文章内容…"
        ></textarea>
        <span class="form-hint">{{ form.content.length }} / 20000 字符</span>
      </div>
      <template #footer>
        <button class="btn btn-ghost" type="button" @click="modalOpen = false">取消</button>
        <button class="btn btn-primary" type="button" :disabled="saving" @click="save">
          {{ saving ? '保存中…' : editingId ? '保存修改' : '导入并创建' }}
        </button>
      </template>
    </AppModal>

    <AppModal
      :open="Boolean(deleteTarget)"
      title="删除文章"
      width="420px"
      @close="deleteTarget = null"
    >
      <p class="confirm-text">
        确定要删除《{{ deleteTarget?.title }}》吗？此操作不可恢复，已产生的练习记录会保留。
      </p>
      <template #footer>
        <button class="btn btn-ghost" type="button" @click="deleteTarget = null">取消</button>
        <button class="btn btn-danger" type="button" @click="confirmDelete">确认删除</button>
      </template>
    </AppModal>
  </main>
</template>

<style scoped>
.hint-strip {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  margin-bottom: 20px;
  border-color: rgba(106, 168, 255, 0.16);
  background: var(--blue-soft);
}

.hint-icon {
  color: var(--blue);
  flex: none;
  display: inline-flex;
}

.hint-strip p {
  flex: 1;
  font-size: 12px;
  color: var(--muted);
  line-height: 1.7;
}

.hint-tag {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--faint);
  white-space: nowrap;
}

.text-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.text-card {
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.text-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.text-badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.text-actions {
  display: flex;
  gap: 4px;
}

.icon-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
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

.text-card h2 {
  margin-top: 16px;
  font-size: 18px;
  font-weight: 600;
}

.text-preview {
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.8;
  color: var(--muted);
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

.text-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.text-date {
  font-size: 10.5px;
  color: var(--faint);
}

.content-area {
  min-height: 220px;
  font-family: var(--font-mono);
  font-size: 13px;
}

.confirm-text {
  font-size: 13.5px;
  color: var(--text-soft);
  line-height: 1.8;
}

@media (max-width: 760px) {
  .text-grid {
    grid-template-columns: 1fr;
  }
}
</style>
