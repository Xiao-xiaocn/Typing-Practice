import { Router } from 'express';
import { db } from '../db.js';
import { requireAdmin, now, safeText } from '../lib/auth.js';
import { CATEGORY_MAP } from '../content/index.js';
import { ah } from '../lib/async.js';

const router = Router();
router.use(requireAdmin);

router.get(
  '/overview',
  ah(async (_req, res) => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayTs = startOfToday.getTime();
    const weekTs = Date.now() - 7 * 86400000;

    const usersCount = await db('users').count({ total: '*' }).first();
    const resultsCount = await db('results').count({ total: '*' }).first();
    const todayResults = await db('results').where('created_at', '>=', todayTs).count({ total: '*' }).first();
    const todayUsers = await db('users').where('created_at', '>=', todayTs).count({ total: '*' }).first();
    const weekUsers = await db('results')
      .where('created_at', '>=', weekTs)
      .countDistinct({ total: 'user_id' })
      .first();
    const avg = await db('results').avg({ value: 'wpm' }).first();
    const chars = await db('results').sum({ value: 'chars' }).first();

    const categoryRows = await db('results')
      .select('category')
      .count({ sessions: '*' })
      .avg({ avgWpm: 'wpm' })
      .avg({ avgAccuracy: 'accuracy' })
      .groupBy('category');

    const recentUsers = await db('users')
      .orderBy('id', 'desc')
      .limit(5)
      .select('id', 'username', 'email', 'role', 'created_at');

    res.json({
      overview: {
        users: Number(usersCount?.total || 0),
        results: Number(resultsCount?.total || 0),
        todayResults: Number(todayResults?.total || 0),
        todayUsers: Number(todayUsers?.total || 0),
        weekActiveUsers: Number(weekUsers?.total || 0),
        avgWpm: Math.round(Number(avg?.value || 0)),
        totalChars: Number(chars?.value || 0),
      },
      categories: categoryRows.map((row) => ({
        category: row.category,
        name: CATEGORY_MAP.get(row.category)?.name || row.category,
        sessions: Number(row.sessions || 0),
        avgWpm: Math.round(Number(row.avgWpm || 0)),
        avgAccuracy: Math.round(Number(row.avgAccuracy || 0) * 10) / 10,
      })),
      recentUsers: recentUsers.map((user) => ({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
      })),
    });
  })
);

router.get(
  '/users',
  ah(async (req, res) => {
    const page = Math.max(1, Math.round(Number(req.query.page) || 1));
    const pageSize = Math.min(50, Math.max(5, Math.round(Number(req.query.pageSize) || 10)));
    const search = String(req.query.search || '').trim();

    const base = db('users');
    if (search) {
      base.where((builder) => {
        builder.where('email', 'like', `%${search}%`).orWhere('username', 'like', `%${search}%`);
      });
    }
    const countRow = await base.clone().count({ total: '*' }).first();
    const total = Number(countRow?.total || 0);

    const rows = await base
      .clone()
      .orderBy('id', 'desc')
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    const ids = rows.map((row) => row.id);
    const resultCounts = ids.length
      ? await db('results')
          .whereIn('user_id', ids)
          .select('user_id')
          .count({ total: '*' })
          .groupBy('user_id')
      : [];
    const countMap = new Map(resultCounts.map((row) => [row.user_id, Number(row.total || 0)]));

    res.json({
      total,
      page,
      pageSize,
      users: rows.map((row) => ({
        id: row.id,
        email: row.email,
        username: row.username,
        role: row.role,
        banned: Boolean(row.banned),
        provider: row.provider,
        avatarUrl: row.avatar_url,
        createdAt: row.created_at,
        sessions: countMap.get(row.id) || 0,
      })),
    });
  })
);

router.patch(
  '/users/:id',
  ah(async (req, res) => {
    const id = Number(req.params.id);
    if (id === req.user.id) return res.status(400).json({ message: '不能修改自己的账号状态' });
    const target = await db('users').where({ id }).first();
    if (!target) return res.status(404).json({ message: '用户不存在' });

    const updates = {};
    if (req.body?.role !== undefined) {
      if (!['user', 'admin'].includes(req.body.role))
        return res.status(400).json({ message: '角色无效' });
      updates.role = req.body.role;
    }
    if (req.body?.banned !== undefined) {
      updates.banned = Boolean(req.body.banned);
    }
    if (!Object.keys(updates).length) return res.status(400).json({ message: '没有需要更新的内容' });

    const willLoseAdmin =
      target.role === 'admin' &&
      (updates.role === 'user' || updates.banned === true);
    if (willLoseAdmin) {
      const remaining = await db('users')
        .where({ role: 'admin', banned: false })
        .whereNot({ id: target.id })
        .count({ total: '*' })
        .first();
      if (!Number(remaining?.total || 0))
        return res.status(400).json({ message: '至少需要保留一名可用管理员' });
    }

    await db('users').where({ id }).update(updates);
    res.json({ ok: true });
  })
);

router.delete(
  '/users/:id',
  ah(async (req, res) => {
    const id = Number(req.params.id);
    if (id === req.user.id) return res.status(400).json({ message: '不能删除自己的账号' });
    const target = await db('users').where({ id }).first();
    if (!target) return res.status(404).json({ message: '用户不存在' });
    if (target.role === 'admin') {
      const remaining = await db('users')
        .where({ role: 'admin', banned: false })
        .whereNot({ id: target.id })
        .count({ total: '*' })
        .first();
      if (!Number(remaining?.total || 0))
        return res.status(400).json({ message: '至少需要保留一名可用管理员' });
    }

    await db.transaction(async (trx) => {
      await trx('results').where({ user_id: id }).delete();
      await trx('texts').where({ user_id: id }).delete();
      await trx('plans').where({ user_id: id }).delete();
      await trx('key_stats').where({ user_id: id }).delete();
      await trx('users').where({ id }).delete();
    });
    res.json({ ok: true });
  })
);

router.get(
  '/levels',
  ah(async (_req, res) => {
    const rows = await db('levels').orderBy([{ column: 'category' }, { column: 'idx' }]);
    res.json({
      levels: rows.map((row) => ({
        id: row.id,
        category: row.category,
        categoryName: CATEGORY_MAP.get(row.category)?.name || row.category,
        index: row.idx,
        title: row.title,
        description: row.description,
        text: row.text,
        lang: row.lang,
        langName: row.lang_name,
        difficulty: row.difficulty,
        editableText: row.category !== 'shuangpin',
        updatedAt: row.updated_at,
      })),
    });
  })
);

router.patch(
  '/levels/:id',
  ah(async (req, res) => {
    const row = await db('levels').where({ id: req.params.id }).first();
    if (!row) return res.status(404).json({ message: '关卡不存在' });

    const title = req.body?.title === undefined ? row.title : String(req.body.title).trim();
    const description =
      req.body?.description === undefined ? row.description : safeText(req.body.description, 500).trim();
    if (!title || title.length > 80) return res.status(400).json({ message: '标题需在 1-80 个字符之间' });

    const updates = { title, description, updated_at: now() };
    if (row.category !== 'shuangpin' && req.body?.text !== undefined) {
      const text = safeText(req.body.text, 20000).trim();
      if (text.length < 5) return res.status(400).json({ message: '关卡内容至少需要 5 个字符' });
      updates.text = text;
    }

    await db('levels').where({ id: row.id }).update(updates);
    res.json({ ok: true });
  })
);

export default router;
