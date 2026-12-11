import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, now, clampInt } from '../lib/auth.js';
import { ah } from '../lib/async.js';

const router = Router();
router.use(requireAuth);

const MAX_BATCH = 120;

function isValidKey(value) {
  return typeof value === 'string' && value.length >= 1 && value.length <= 4 && !/[\u0000-\u001f]/.test(value);
}

router.get(
  '/',
  ah(async (req, res) => {
    const rows = await db('key_stats').where({ user_id: req.user.id });
    const stats = {};
    for (const row of rows) {
      stats[row.key_char] = {
        correct: row.correct,
        errors: row.errors,
        totalMs: row.total_ms,
      };
    }
    res.json({ stats });
  })
);

router.post(
  '/',
  ah(async (req, res) => {
    const raw = Array.isArray(req.body?.stats) ? req.body.stats : [];
    if (!raw.length) return res.status(400).json({ message: '缺少统计数据' });
    if (raw.length > MAX_BATCH) return res.status(400).json({ message: '单次同步的键位过多' });

    const deltaMap = new Map();
    for (const item of raw) {
      const key = String(item?.key ?? '');
      if (!isValidKey(key)) continue;
      const correct = clampInt(item?.correct, 0, 100000);
      const errors = clampInt(item?.errors, 0, 100000);
      const totalMs = clampInt(item?.totalMs, 0, 100000000);
      if (!correct && !errors && !totalMs) continue;
      const existing = deltaMap.get(key);
      if (existing) {
        existing.correct += correct;
        existing.errors += errors;
        existing.totalMs += totalMs;
      } else {
        deltaMap.set(key, { key, correct, errors, totalMs });
      }
    }
    if (!deltaMap.size) return res.json({ ok: true, saved: 0 });

    await db.transaction(async (trx) => {
      const rows = await trx('key_stats')
        .where({ user_id: req.user.id })
        .whereIn('key_char', [...deltaMap.keys()]);
      const rowMap = new Map(rows.map((row) => [row.key_char, row]));
      const stamp = now();

      for (const delta of deltaMap.values()) {
        const row = rowMap.get(delta.key);
        if (row) {
          await trx('key_stats').where({ id: row.id }).update({
            correct: row.correct + delta.correct,
            errors: row.errors + delta.errors,
            total_ms: row.total_ms + delta.totalMs,
            updated_at: stamp,
          });
        } else {
          await trx('key_stats').insert({
            user_id: req.user.id,
            key_char: delta.key,
            correct: delta.correct,
            errors: delta.errors,
            total_ms: delta.totalMs,
            updated_at: stamp,
          });
        }
      }
    });

    res.json({ ok: true, saved: deltaMap.size });
  })
);

router.delete(
  '/',
  ah(async (req, res) => {
    await db('key_stats').where({ user_id: req.user.id }).delete();
    res.json({ ok: true });
  })
);

export default router;
