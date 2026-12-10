import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { config } from '../config.js';
import { signToken, publicUser, requireAuth, now } from '../lib/auth.js';
import { ah } from '../lib/async.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OAUTH_STATE_COOKIE = 'keyflow_oauth_state';
const OAUTH_STATE_PATH = '/api/auth';

function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  const prefix = `${name}=`;
  for (const part of raw.split(';')) {
    const item = part.trim();
    if (item.startsWith(prefix)) {
      const value = item.slice(prefix.length);
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }
  return '';
}

function statesMatch(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length > 0 && left.length === right.length && crypto.timingSafeEqual(left, right);
}

router.post(
  '/register',
  ah(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: '请输入有效的邮箱地址' });
    if (username.length < 2 || username.length > 24)
      return res.status(400).json({ message: '用户名长度需在 2-24 个字符之间' });
    if (password.length < 6) return res.status(400).json({ message: '密码至少需要 6 位' });

    const exists = await db('users').where({ email }).first();
    if (exists) {
      const message = exists.password_hash
        ? '该邮箱已被注册'
        : '该邮箱已通过 GitHub 注册，请使用 GitHub 登录';
      return res.status(409).json({ message });
    }

    const user = await db.transaction(async (trx) => {
      const countRow = await trx('users').count({ total: '*' }).first();
      const isFirstUser = Number(countRow?.total || 0) === 0;
      await trx('users').insert({
        email,
        username,
        password_hash: bcrypt.hashSync(password, 10),
        provider: 'local',
        role: isFirstUser ? 'admin' : 'user',
        banned: false,
        created_at: now(),
      });
      return trx('users').where({ email }).first();
    });
    res.json({ token: signToken(user), user: publicUser(user) });
  })
);

router.post(
  '/login',
  ah(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const user = await db('users').where({ email }).first();
    if (!user) return res.status(401).json({ message: '邮箱或密码不正确' });
    if (user.banned) return res.status(403).json({ message: '账号已被停用，请联系管理员' });
    if (!user.password_hash)
      return res.status(400).json({ message: '该邮箱通过 GitHub 注册，请使用 GitHub 登录' });
    if (!bcrypt.compareSync(password, user.password_hash))
      return res.status(401).json({ message: '邮箱或密码不正确' });
    res.json({ token: signToken(user), user: publicUser(user) });
  })
);

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.get('/github/status', (_req, res) => {
  res.json({ enabled: config.github.enabled });
});

router.get('/github', (req, res) => {
  if (!config.github.enabled) {
    return res.redirect(`${config.frontendUrl}/auth/callback?error=github_unconfigured`);
  }
  const state = crypto.randomBytes(32).toString('hex');
  res.cookie(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    maxAge: 10 * 60 * 1000,
    path: OAUTH_STATE_PATH,
  });
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', config.github.clientId);
  url.searchParams.set('redirect_uri', config.github.callbackUrl);
  url.searchParams.set('scope', 'user:email');
  url.searchParams.set('state', state);
  res.redirect(url.toString());
});

router.get(
  '/github/callback',
  ah(async (req, res) => {
    const fail = (reason) => res.redirect(`${config.frontendUrl}/auth/callback?error=${reason}`);
    const { code, state } = req.query;
    const expectedState = readCookie(req, OAUTH_STATE_COOKIE);
    res.clearCookie(OAUTH_STATE_COOKIE, { path: OAUTH_STATE_PATH });
    if (!code || !state) return fail('github_denied');
    if (!expectedState || !statesMatch(state, expectedState)) return fail('invalid_state');

    try {
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: config.github.clientId,
          client_secret: config.github.clientSecret,
          code,
          redirect_uri: config.github.callbackUrl,
        }),
      });
      const tokenJson = await tokenRes.json();
      const accessToken = tokenJson.access_token;
      if (!accessToken) return fail('github_token_failed');

      const headers = {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'KeyFlow',
      };
      const profileRes = await fetch('https://api.github.com/user', { headers });
      const profile = await profileRes.json();

      let email = profile.email;
      if (!email) {
        const emailRes = await fetch('https://api.github.com/user/emails', { headers });
        const emails = await emailRes.json();
        if (Array.isArray(emails)) {
          const primary = emails.find((item) => item.primary && item.verified) || emails.find((item) => item.verified);
          email = primary?.email;
        }
      }
      if (!email) email = `${profile.login}@users.noreply.github.com`;
      email = String(email).toLowerCase();

      let user = await db('users').where({ github_id: String(profile.id) }).first();
      if (!user) {
        user = await db('users').where({ email }).first();
        if (user) {
          // 已存在本地密码账号时不自动合并，避免未验证邮箱被用于账号预劫持
          if (user.password_hash) return fail('email_exists');
          await db('users')
            .where({ id: user.id })
            .update({
              github_id: String(profile.id),
              avatar_url: profile.avatar_url || user.avatar_url,
              provider: 'github',
            });
        } else {
          const countRow = await db('users').count({ total: '*' }).first();
          const isFirstUser = Number(countRow?.total || 0) === 0;
          await db('users').insert({
            email,
            username: profile.name || profile.login || 'GitHub 用户',
            password_hash: null,
            provider: 'github',
            github_id: String(profile.id),
            avatar_url: profile.avatar_url || null,
            role: isFirstUser ? 'admin' : 'user',
            banned: false,
            created_at: now(),
          });
        }
        user = await db('users').where({ email }).first();
      }

      if (!user) return fail('github_user_failed');
      if (user.banned) return fail('account_banned');

      res.redirect(`${config.frontendUrl}/auth/callback?token=${encodeURIComponent(signToken(user))}`);
    } catch (error) {
      console.error('[auth] GitHub OAuth 失败', error);
      return fail('github_failed');
    }
  })
);

export default router;
