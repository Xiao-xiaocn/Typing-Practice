import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, now } from '../lib/auth.js';
import { ah } from '../lib/async.js';

const router = Router();
router.use(requireAuth);

function detectLanguage(content) {
  const text = String(content || '');
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  if (text.length && cjk / text.length > 0.12) return 'chinese';
  if (/\n/.test(text) && /[{};=<>]|function |const |def |SELECT |import /i.test(text)) return 'code';
  return 'english';
}

router.get(
  '/',
  ah(async (req, res) => {
    const rows = await db('texts')
      .where({ user_id: req.user.id })
      .orderBy('updated_at', 'desc');
    res.json({
      texts: rows.map((row) => ({
        id: row.id,
        title: row.title,
        language: row.language,
        preview: row.content.slice(0, 90),
        chars: Array.from(row.content).length,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
    });
  })
);

router.post(
  '/',
  ah(async (req, res) => {
    const title = String(req.body?.title || '').trim();
    const content = String(req.body?.content || '').trim();
    if (title.length < 1 || title.length > 80)
      return res.status(400).json({ message: '标题长度需在 1-80 个字符之间' });
    if (content.length < 10) return res.status(400).json({ message: '文章内容至少需要 10 个字符' });
    if (content.length > 20000) return res.status(400).json({ message: '文章内容不能超过 20000 个字符' });

    const language = ['chinese', 'english', 'code'].includes(req.body?.language)
      ? req.body.language
      : detectLanguage(content);
    const ts = now();
    await db('texts').insert({
      user_id: req.user.id,
      title,
      content,
      language,
      created_at: ts,
      updated_at: ts,
    });
    const row = await db('texts').where({ user_id: req.user.id }).orderBy('id', 'desc').first();
    res.json({ text: { id: row.id, title: row.title, language: row.language } });
  })
);

router.get(
  '/:id',
  ah(async (req, res) => {
    const row = await db('texts').where({ id: req.params.id, user_id: req.user.id }).first();
    if (!row) return res.status(404).json({ message: '文章不存在' });
    res.json({
      text: {
        id: row.id,
        title: row.title,
        content: row.content,
        language: row.language,
        chars: Array.from(row.content).length,
        createdAt: row.created_at,
      },
    });
  })
);

router.put(
  '/:id',
  ah(async (req, res) => {
    const row = await db('texts').where({ id: req.params.id, user_id: req.user.id }).first();
    if (!row) return res.status(404).json({ message: '文章不存在' });
    const title = req.body?.title === undefined ? row.title : String(req.body.title).trim();
    const content = req.body?.content === undefined ? row.content : String(req.body.content).trim();
    if (!title) return res.status(400).json({ message: '标题不能为空' });
    if (content.length < 10) return res.status(400).json({ message: '文章内容至少需要 10 个字符' });
    if (content.length > 20000) return res.status(400).json({ message: '文章内容不能超过 20000 个字符' });

    await db('texts')
      .where({ id: row.id })
      .update({ title, content, language: detectLanguage(content), updated_at: now() });
    res.json({ ok: true });
  })
);

router.delete(
  '/:id',
  ah(async (req, res) => {
    await db('texts').where({ id: req.params.id, user_id: req.user.id }).delete();
    res.json({ ok: true });
  })
);

export default router;
