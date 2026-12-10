import { Router } from 'express';
import { db } from '../db.js';
import { CATEGORIES, CATEGORY_MAP, CODE_LANGUAGES } from '../content/index.js';
import { buildShuangpinTokens } from '../lib/shuangpin.js';
import { buildRandomKeyText, isRandomKeyLevel } from '../lib/random-keys.js';
import { ah } from '../lib/async.js';

const router = Router();

function metaOf(row) {
  return {
    id: row.id,
    category: row.category,
    index: row.idx,
    title: row.title,
    description: row.description,
    difficulty: row.difficulty,
    lang: row.lang || null,
    langName: row.lang_name || null,
  };
}

router.get(
  '/categories',
  ah(async (_req, res) => {
    const rows = await db('levels').select('*').orderBy([{ column: 'category' }, { column: 'idx' }]);
    const categories = CATEGORIES.map((category) => {
      const levels = rows.filter((row) => row.category === category.id).map(metaOf);
      return { ...category, levelCount: levels.length, levels };
    });
    res.json({ categories, codeLanguages: CODE_LANGUAGES });
  })
);

router.get(
  '/categories/:id',
  ah(async (req, res) => {
    const category = CATEGORY_MAP.get(req.params.id);
    if (!category) return res.status(404).json({ message: '练习类型不存在' });
    const rows = await db('levels')
      .where({ category: category.id })
      .orderBy('idx', 'asc');
    res.json({
      category: { ...category, levelCount: rows.length },
      levels: rows.map(metaOf),
      codeLanguages: category.id === 'code' ? CODE_LANGUAGES : [],
    });
  })
);

router.get(
  '/levels/:id',
  ah(async (req, res) => {
    const row = await db('levels').where({ id: req.params.id }).first();
    if (!row) return res.status(404).json({ message: '关卡不存在' });
    const category = CATEGORY_MAP.get(row.category);
    if (!category) return res.status(404).json({ message: '练习类型不存在' });

    const siblings = await db('levels')
      .where({ category: row.category })
      .orderBy('idx', 'asc')
      .select('id', 'idx');
    const pos = siblings.findIndex((item) => item.id === row.id);
    const nextLevelId = pos >= 0 && pos < siblings.length - 1 ? siblings[pos + 1].id : null;

    let text = row.text;
    let tokens = null;
    let isRandom = false;
    if (category.id === 'shuangpin') {
      const pinyin = row.pinyin ? JSON.parse(row.pinyin) : [];
      tokens = buildShuangpinTokens(row.text, pinyin);
      text = tokens.map((token) => token.code).join(' ');
    } else if (isRandomKeyLevel(row.id)) {
      text = buildRandomKeyText(row.id);
      isRandom = true;
    }

    res.json({
      level: {
        ...metaOf(row),
        text,
        tokens,
        isRandom,
        inputMode: category.inputMode,
        metric: category.metric,
      },
      category,
      nextLevelId,
    });
  })
);

export default router;
