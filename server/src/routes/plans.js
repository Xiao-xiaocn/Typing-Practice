import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, now } from '../lib/auth.js';
import { ah } from '../lib/async.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  ah(async (req, res) => {
    const plans = await db('plans').where({ user_id: req.user.id }).orderBy('id', 'desc');
    if (!plans.length) return res.json({ plans: [] });

    const levelIds = [...new Set(plans.flatMap((plan) => (JSON.parse(plan.items) || []).map((item) => item.levelId)))];
    const levels = levelIds.length
      ? await db('levels').whereIn('id', levelIds).select('id', 'title', 'category', 'difficulty')
      : [];
    const levelMap = new Map(levels.map((level) => [level.id, level]));

    const results = await db('results')
      .where({ user_id: req.user.id })
      .whereIn('level_id', levelIds.length ? levelIds : ['__none__'])
      .select('level_id', 'created_at');

    res.json({
      plans: plans.map((plan) => {
        const rawItems = JSON.parse(plan.items) || [];
        const items = rawItems.map((item) => {
          const level = levelMap.get(item.levelId);
          const done = results.filter(
            (row) => row.level_id === item.levelId && row.created_at >= plan.created_at
          ).length;
          return {
            levelId: item.levelId,
            target: item.target,
            done: Math.min(done, item.target),
            title: level?.title || '已下线关卡',
            category: level?.category || 'unknown',
            difficulty: level?.difficulty || 1,
          };
        });
        const totalTarget = items.reduce((sum, item) => sum + item.target, 0);
        const totalDone = items.reduce((sum, item) => sum + item.done, 0);
        return {
          id: plan.id,
          title: plan.title,
          note: plan.note || '',
          createdAt: plan.created_at,
          items,
          progress: totalTarget ? Math.round((totalDone / totalTarget) * 100) : 0,
          completed: totalTarget > 0 && totalDone >= totalTarget,
        };
      }),
    });
  })
);

router.post(
  '/',
  ah(async (req, res) => {
    const title = String(req.body?.title || '').trim();
    const note = String(req.body?.note || '').trim().slice(0, 300);
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!title) return res.status(400).json({ message: '请填写计划名称' });
    if (!rawItems.length) return res.status(400).json({ message: '请至少选择一个关卡' });
    if (rawItems.length > 20) return res.status(400).json({ message: '单个计划最多包含 20 个关卡' });

    const items = [];
    for (const item of rawItems) {
      const levelId = String(item?.levelId || '');
      const target = Math.min(99, Math.max(1, Math.round(Number(item?.target) || 1)));
      const level = await db('levels').where({ id: levelId }).first();
      if (!level) return res.status(400).json({ message: `关卡 ${levelId} 不存在` });
      if (!items.some((existing) => existing.levelId === levelId)) {
        items.push({ levelId, target });
      }
    }

    await db('plans').insert({
      user_id: req.user.id,
      title,
      note,
      items: JSON.stringify(items),
      created_at: now(),
    });
    res.json({ ok: true });
  })
);

router.delete(
  '/:id',
  ah(async (req, res) => {
    await db('plans').where({ id: req.params.id, user_id: req.user.id }).delete();
    res.json({ ok: true });
  })
);

export default router;
