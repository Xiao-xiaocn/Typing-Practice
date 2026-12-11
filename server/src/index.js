import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { db, initDb } from './db.js';
import { attachUser } from './lib/auth.js';
import authRoutes from './routes/auth.js';
import contentRoutes from './routes/content.js';
import resultRoutes from './routes/results.js';
import leaderboardRoutes from './routes/leaderboard.js';
import textRoutes from './routes/texts.js';
import planRoutes from './routes/plans.js';
import keyStatRoutes from './routes/key-stats.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');

const app = express();
app.disable('x-powered-by');

const normalizeOrigin = (value) => String(value || '').replace(/\/+$/, '');
const allowedOrigins = new Set([
  normalizeOrigin(config.frontendUrl),
  `http://localhost:${config.port}`,
  `http://127.0.0.1:${config.port}`,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(attachUser);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: config.dbClient, github: config.github.enabled });
});

app.use('/api/auth', authRoutes);
app.use('/api', contentRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/texts', textRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/key-stats', keyStatRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ message: '接口不存在' });
});

// 生产环境：直接托管前端构建产物
const dist = path.resolve(serverRoot, '../web/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('[server] 未处理异常', err);
  res.status(500).json({ message: '服务器内部错误，请稍后再试' });
});

async function bootstrap() {
  try {
    await initDb();
    app.listen(config.port, () => {
      console.log(`[server] KeyFlow API 已启动：http://localhost:${config.port}`);
      console.log(`[server] 前端地址：${config.frontendUrl}`);
      if (!config.github.enabled) {
        console.log('[server] GitHub 登录未配置（可在 .env 中填写 GITHUB_CLIENT_ID / SECRET）');
      }
    });
  } catch (error) {
    console.error('[server] 启动失败', error);
    process.exit(1);
  }
}

bootstrap();

const shutdown = async () => {
  await db.destroy();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
