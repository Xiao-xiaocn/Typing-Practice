import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const client = (process.env.DB_CLIENT || 'sqlite').toLowerCase();
const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const WEAK_JWT_SECRETS = new Set([
  'change-me-to-a-long-random-string',
  'keyflow-dev-secret-change-me',
  'secret',
  'changeme',
]);

// 优先使用环境变量；未配置时生成并持久化一个随机密钥，避免使用公开默认值
function resolveJwtSecret() {
  const fromEnv = String(process.env.JWT_SECRET || '').trim();
  if (fromEnv) {
    if (fromEnv.length < 32 || WEAK_JWT_SECRETS.has(fromEnv)) {
      throw new Error('JWT_SECRET 必须是至少 32 位的随机字符串，请修改 server/.env');
    }
    return fromEnv;
  }

  const dataDir = path.join(serverRoot, 'data');
  const secretFile = path.join(dataDir, 'jwt-secret');
  try {
    const existing = fs.readFileSync(secretFile, 'utf8').trim();
    if (existing.length >= 32) return existing;
  } catch {
    // 文件不存在或不可读时重新生成
  }

  fs.mkdirSync(dataDir, { recursive: true });
  const generated = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(secretFile, `${generated}\n`, { mode: 0o600 });
  console.log('[config] 未配置 JWT_SECRET，已自动生成 server/data/jwt-secret');
  return generated;
}

function buildDbConfig() {
  if (client === 'mysql' || client === 'mysql2') {
    return {
      client: 'mysql2',
      connection: {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'keyflow',
        charset: 'utf8mb4',
      },
    };
  }
  if (client === 'pg' || client === 'postgres' || client === 'postgresql') {
    return {
      client: 'pg',
      connection: {
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 5432),
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'keyflow',
      },
    };
  }
  return {
    client: 'better-sqlite3',
    connection: { filename: path.join(serverRoot, 'data', 'keyflow.db') },
    useNullAsDefault: true,
  };
}

export const config = {
  port: Number(process.env.PORT || 3001),
  jwtSecret: resolveJwtSecret(),
  isProduction: process.env.NODE_ENV === 'production',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  dbClient: client,
  db: buildDbConfig(),
  github: {
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    callbackUrl:
      process.env.GITHUB_CALLBACK_URL ||
      `http://localhost:${Number(process.env.PORT || 3001)}/api/auth/github/callback`,
    get enabled() {
      return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
    },
  },
};
