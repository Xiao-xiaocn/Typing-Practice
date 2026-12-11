import knex from 'knex';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { LEVELS } from './content/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const now = () => Date.now();

export const db = knex(config.db);

async function createUsers() {
  if (await db.schema.hasTable('users')) return;
  await db.schema.createTable('users', (t) => {
    t.increments('id').primary();
    t.string('email', 190).notNullable().unique();
    t.string('username', 80).notNullable();
    t.string('password_hash', 255).nullable();
    t.string('provider', 20).notNullable().defaultTo('local');
    t.string('github_id', 64).nullable();
    t.string('avatar_url', 500).nullable();
    t.string('role', 20).notNullable().defaultTo('user');
    t.boolean('banned').notNullable().defaultTo(false);
    t.bigInteger('created_at').notNullable();
  });
}

async function createLevels() {
  if (await db.schema.hasTable('levels')) return;
  await db.schema.createTable('levels', (t) => {
    t.string('id', 80).primary();
    t.string('category', 30).notNullable();
    t.integer('idx').notNullable().defaultTo(0);
    t.string('title', 120).notNullable();
    t.text('description').notNullable();
    t.text('text').notNullable();
    t.string('lang', 40).nullable();
    t.string('lang_name', 60).nullable();
    t.integer('difficulty').notNullable().defaultTo(1);
    t.text('pinyin').nullable();
    t.bigInteger('updated_at').notNullable();
    t.index(['category']);
  });
}

async function createResults() {
  if (await db.schema.hasTable('results')) return;
  await db.schema.createTable('results', (t) => {
    t.increments('id').primary();
    t.integer('user_id').notNullable();
    t.string('level_id', 80).nullable();
    t.integer('custom_text_id').nullable();
    t.string('category', 30).notNullable();
    t.integer('wpm').notNullable().defaultTo(0);
    t.integer('cpm').notNullable().defaultTo(0);
    t.float('accuracy').notNullable().defaultTo(0);
    t.integer('duration_ms').notNullable().defaultTo(0);
    t.integer('chars').notNullable().defaultTo(0);
    t.integer('errors').notNullable().defaultTo(0);
    t.bigInteger('created_at').notNullable();
    t.index(['user_id']);
    t.index(['level_id']);
    t.index(['created_at']);
  });
}

async function createTexts() {
  if (await db.schema.hasTable('texts')) return;
  await db.schema.createTable('texts', (t) => {
    t.increments('id').primary();
    t.integer('user_id').notNullable();
    t.string('title', 160).notNullable();
    t.text('content').notNullable();
    t.string('language', 40).notNullable().defaultTo('auto');
    t.bigInteger('created_at').notNullable();
    t.bigInteger('updated_at').notNullable();
    t.index(['user_id']);
  });
}

async function createPlans() {
  if (await db.schema.hasTable('plans')) return;
  await db.schema.createTable('plans', (t) => {
    t.increments('id').primary();
    t.integer('user_id').notNullable();
    t.string('title', 160).notNullable();
    t.text('note').nullable();
    t.text('items').notNullable();
    t.bigInteger('created_at').notNullable();
    t.index(['user_id']);
  });
}

async function createKeyStats() {
  if (await db.schema.hasTable('key_stats')) return;
  await db.schema.createTable('key_stats', (t) => {
    t.increments('id').primary();
    t.integer('user_id').notNullable();
    t.string('key_char', 8).notNullable();
    t.integer('correct').notNullable().defaultTo(0);
    t.integer('errors').notNullable().defaultTo(0);
    t.bigInteger('total_ms').notNullable().defaultTo(0);
    t.bigInteger('updated_at').notNullable();
    t.unique(['user_id', 'key_char']);
    t.index(['user_id']);
  });
}

export async function initDb() {
  if (config.db.client === 'better-sqlite3') {
    fs.mkdirSync(path.resolve(__dirname, '../data'), { recursive: true });
  }

  await createUsers();
  await createLevels();
  await createResults();
  await createTexts();
  await createPlans();
  await createKeyStats();

  // 同步内置关卡：新增缺失关卡、更新排序，但不覆盖管理端已编辑的标题/正文
  const existingRows = await db('levels').select('id', 'idx');
  const existingMap = new Map(existingRows.map((row) => [row.id, row]));
  const toInsert = LEVELS.filter((level) => !existingMap.has(level.id)).map((level) => ({
    id: level.id,
    category: level.category,
    idx: level.index,
    title: level.title,
    description: level.description,
    text: level.text,
    lang: level.lang || null,
    lang_name: level.langName || null,
    difficulty: level.difficulty,
    pinyin: level.pinyin ? JSON.stringify(level.pinyin) : null,
    updated_at: now(),
  }));
  if (toInsert.length) {
    for (let i = 0; i < toInsert.length; i += 40) {
      await db('levels').insert(toInsert.slice(i, i + 40));
    }
  }

  const toReorder = LEVELS.filter(
    (level) => existingMap.has(level.id) && Number(existingMap.get(level.id).idx) !== level.index
  );
  for (const level of toReorder) {
    await db('levels').where({ id: level.id }).update({ idx: level.index });
  }
  if (toInsert.length || toReorder.length) {
    console.log(`[db] 关卡同步：新增 ${toInsert.length} 个，重排 ${toReorder.length} 个`);
  }

  // 清理旧版本使用公开默认密码创建的演示管理员
  await removeLegacyDemoAdmin();

  console.log(`[db] 数据库就绪（${config.dbClient}）`);
}

async function removeLegacyDemoAdmin() {
  const legacy = await db('users')
    .where({ email: 'admin@keyflow.app', role: 'admin' })
    .first();
  if (!legacy?.password_hash) return;
  if (!bcrypt.compareSync('Admin123456', legacy.password_hash)) return;

  // 优先把最早注册的正常用户提升为管理员，避免移除演示账号后没有管理员
  const replacement = await db('users')
    .whereNot({ id: legacy.id })
    .where({ banned: false })
    .orderBy('id', 'asc')
    .first();

  await db.transaction(async (trx) => {
    if (replacement) {
      await trx('users').where({ id: replacement.id }).update({ role: 'admin' });
    }
    await trx('results').where({ user_id: legacy.id }).delete();
    await trx('texts').where({ user_id: legacy.id }).delete();
    await trx('plans').where({ user_id: legacy.id }).delete();
    await trx('key_stats').where({ user_id: legacy.id }).delete();
    await trx('users').where({ id: legacy.id }).delete();
  });
  console.log('[db] 已移除使用默认密码的演示管理员账号');
}
