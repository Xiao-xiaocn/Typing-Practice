import { Router } from 'express';
import { db } from '../db.js';
import { CATEGORY_MAP } from '../content/index.js';
import { ah } from '../lib/async.js';

const router = Router();

async function buildBoard(levelId, metric, limit = 20, since = 0) {
  let query = db('results').where({ level_id: levelId });
  if (since) query = query.where('created_at', '>=', since);
  const rows = await query.orderBy(metric, 'desc').limit(600);
  const bestByUser = new Map();
  rows.forEach((row) => {
    if (!bestByUser.has(row.user_id)) bestByUser.set(row.user_id, row);
  });
  const top = [...bestByUser.values()].slice(0, limit);
  if (!top.length) return [];

  const userIds = top.map((row) => row.user_id);
  const users = await db('users')
    .whereIn('id', userIds)
    .where({ banned: false })
    .select('id', 'username', 'avatar_url');
  const userMap = new Map(users.map((user) => [user.id, user]));

  return top
    .filter((row) => userMap.has(row.user_id))
    .map((row, index) => ({
      rank: index + 1,      userId: row.user_id,
      username: userMap.get(row.user_id).username,
      avatarUrl: userMap.get(row.user_id).avatar_url,
      score: row[metric],
      wpm: row.wpm,
      cpm: row.cpm,
      accuracy: row.accuracy,
      createdAt: row.created_at,
    }));
}

router.get(
  '/weekly',
  ah(async (_req, res) => {
    const since = Date.now() - 7 * 86400000;
    const rows = await db('results')
      .where('created_at', '>=', since)
      .whereNot({ category: 'custom' })
      .orderBy('wpm', 'desc')
      .limit(800);
    const bestByUser = new Map();
    rows.forEach((row) => {
      const item = bestByUser.get(row.user_id);
      if (!item) {
        bestByUser.set(row.user_id, { row, sessions: 1, chars: row.chars });
      } else {
        item.sessions += 1;
        item.chars += row.chars;
        if (row.wpm > item.row.wpm) item.row = row;
      }
    });

    const top = [...bestByUser.values()].sort((a, b) => b.row.wpm - a.row.wpm).slice(0, 10);
    const users = await db('users')
      .whereIn('id', top.map((item) => item.row.user_id))
      .where({ banned: false })
      .select('id', 'username', 'avatar_url');
    const userMap = new Map(users.map((user) => [user.id, user]));

    res.json({
      board: top
        .filter((item) => userMap.has(item.row.user_id))
        .map((item, index) => ({
          rank: index + 1,
          userId: item.row.user_id,
          username: userMap.get(item.row.user_id).username,
          avatarUrl: userMap.get(item.row.user_id).avatar_url,
          score: item.row.wpm,
          accuracy: item.row.accuracy,
          sessions: item.sessions,
          chars: item.chars,
        })),
    });
  })
);

router.get(
  '/',
  ah(async (req, res) => {
    const levelId = String(req.query.levelId || '');
    const period = String(req.query.period || 'all');
    if (!levelId) return res.status(400).json({ message: '缺少关卡参数' });

    const level = await db('levels').where({ id: levelId }).first();
    if (!level) return res.status(404).json({ message: '关卡不存在' });
    const category = CATEGORY_MAP.get(level.category);
    const metric = category?.metric === 'cpm' ? 'cpm' : 'wpm';
    const since = period === 'week' ? Date.now() - 7 * 86400000 : 0;

    res.json({
      level: { id: level.id, title: level.title, category: level.category },
      metric,
      board: await buildBoard(level.id, metric, 20, since),
    });
  })
);

export default router;
