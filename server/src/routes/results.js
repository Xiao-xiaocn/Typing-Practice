import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, now, clampInt, clampFloat } from '../lib/auth.js';
import { ah } from '../lib/async.js';

const router = Router();
const CATEGORIES = new Set(['keys', 'english', 'chinese', 'shuangpin', 'code', 'custom']);

const dateKey = (ts) => {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

router.post(
  '/',
  requireAuth,
  ah(async (req, res) => {
    const category = String(req.body?.category || '');
    if (!CATEGORIES.has(category)) return res.status(400).json({ message: '练习类型无效' });

    let level = null;
    let customText = null;
    if (category === 'custom') {
      const customId = clampInt(req.body?.customTextId, 0, 2 ** 31);
      if (!customId) return res.status(400).json({ message: '缺少自定义文章' });
      customText = await db('texts').where({ id: customId, user_id: req.user.id }).first();
      if (!customText) return res.status(404).json({ message: '文章不存在' });
    } else {
      const levelId = String(req.body?.levelId || '');
      level = await db('levels').where({ id: levelId }).first();
      if (!level || level.category !== category)
        return res.status(400).json({ message: '关卡不存在' });
    }

    const wpm = clampInt(req.body?.wpm, 0, 400);
    const cpm = clampInt(req.body?.cpm, 0, 1200);
    const accuracy = clampFloat(req.body?.accuracy, 0, 100);
    const durationMs = clampInt(req.body?.durationMs, 500, 60 * 60 * 1000);
    const chars = clampInt(req.body?.chars, 0, 100000);
    const errors = clampInt(req.body?.errors, 0, 100000);
    const createdAt = now();
    const metric = category === 'chinese' ? 'cpm' : 'wpm';
    const score = metric === 'cpm' ? cpm : wpm;

    let prevBest = 0;
    if (level) {
      const previous = await db('results')
        .where({ user_id: req.user.id, level_id: level.id })
        .max({ best: metric })
        .first();
      prevBest = Number(previous?.best || 0);
    }

    await db('results').insert({
      user_id: req.user.id,
      level_id: level ? level.id : null,
      category,
      wpm,
      cpm,
      accuracy,
      duration_ms: durationMs,
      chars,
      errors,
      created_at: createdAt,
      custom_text_id: customText ? customText.id : null,
    });

    let rank = null;
    let isRecord = false;
    let personalBest = null;

    if (level) {
      isRecord = score > prevBest;
      personalBest = Math.max(prevBest, score);

      const bests = db('results')
        .select('user_id')
        .max({ best: metric })
        .where({ level_id: level.id })
        .groupBy('user_id')
        .as('bests');
      const higher = await db
        .from(bests)
        .count({ total: '*' })
        .where('best', '>', score)
        .first();
      rank = Number(higher?.total || 0) + 1;
    }

    res.json({ ok: true, rank, isRecord, personalBest, metric: category === 'chinese' ? 'cpm' : 'wpm' });
  })
);

router.get(
  '/me',
  requireAuth,
  ah(async (req, res) => {
    const limit = clampInt(req.query.limit, 1, 100);
    const rows = await db('results')
      .where({ user_id: req.user.id })
      .orderBy('id', 'desc')
      .limit(limit);

    const levelIds = [...new Set(rows.map((row) => row.level_id).filter(Boolean))];
    const textIds = [...new Set(rows.map((row) => row.custom_text_id).filter(Boolean))];
    const levels = levelIds.length
      ? await db('levels').whereIn('id', levelIds).select('id', 'title', 'lang_name')
      : [];
    const texts = textIds.length
      ? await db('texts').whereIn('id', textIds).select('id', 'title')
      : [];
    const levelMap = new Map(levels.map((item) => [item.id, item]));
    const textMap = new Map(texts.map((item) => [item.id, item]));

    res.json({
      results: rows.map((row) => ({
        id: row.id,
        category: row.category,
        levelId: row.level_id,
        title:
          levelMap.get(row.level_id)?.title ||
          textMap.get(row.custom_text_id)?.title ||
          (row.category === 'custom' ? '自定义文章' : '未知关卡'),
        wpm: row.wpm,
        cpm: row.cpm,
        accuracy: row.accuracy,
        durationMs: row.duration_ms,
        chars: row.chars,
        errors: row.errors,
        createdAt: row.created_at,
      })),
    });
  })
);

router.get(
  '/stats/me',
  requireAuth,
  ah(async (req, res) => {
    const rows = await db('results')
      .where({ user_id: req.user.id })
      .orderBy('id', 'asc');

    const sessions = rows.length;
    const totalChars = rows.reduce((sum, row) => sum + row.chars, 0);
    const totalTimeMs = rows.reduce((sum, row) => sum + row.duration_ms, 0);
    const bestWpm = rows.reduce((max, row) => Math.max(max, row.wpm), 0);
    const bestCpm = rows.reduce((max, row) => Math.max(max, row.cpm), 0);
    const avgWpm = sessions ? Math.round(rows.reduce((sum, row) => sum + row.wpm, 0) / sessions) : 0;
    const avgAccuracy = sessions
      ? Math.round((rows.reduce((sum, row) => sum + row.accuracy, 0) / sessions) * 10) / 10
      : 0;

    const days = [];
    const dayMap = new Map();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = dateKey(d.getTime());
      const label = `${d.getMonth() + 1}/${d.getDate()}`;
      days.push({ date: key, label, count: 0, chars: 0 });
      dayMap.set(key, days[days.length - 1]);
    }
    rows.forEach((row) => {
      const day = dayMap.get(dateKey(row.created_at));
      if (day) {
        day.count += 1;
        day.chars += row.chars;
      }
    });

    const categoryMap = new Map();
    rows.forEach((row) => {
      if (!categoryMap.has(row.category)) {
        categoryMap.set(row.category, { category: row.category, sessions: 0, chars: 0, wpm: 0, cpm: 0, accuracy: 0, bestWpm: 0 });
      }
      const item = categoryMap.get(row.category);
      item.sessions += 1;
      item.chars += row.chars;
      item.wpm += row.wpm;
      item.cpm += row.cpm;
      item.accuracy += row.accuracy;
      item.bestWpm = Math.max(item.bestWpm, row.wpm);
    });
    const categories = [...categoryMap.values()].map((item) => ({
      category: item.category,
      sessions: item.sessions,
      chars: item.chars,
      avgWpm: Math.round(item.wpm / item.sessions),
      avgCpm: Math.round(item.cpm / item.sessions),
      avgAccuracy: Math.round((item.accuracy / item.sessions) * 10) / 10,
      bestWpm: item.bestWpm,
    }));

    res.json({
      overview: {
        sessions,
        totalChars,
        totalMinutes: Math.round(totalTimeMs / 60000),
        bestWpm,
        bestCpm,
        avgWpm,
        avgAccuracy,
      },
      daily: days,
      categories,
    });
  })
);

export default router;
