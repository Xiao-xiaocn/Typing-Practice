# KeyFlow 键流

一款中文友好的多体系打字练习平台：从基准键位、英文长文、中文拼音输入，到小鹤双拼编码直打与真实代码片段，提供关卡、实时键盘高亮、成绩记录、排行榜与练习计划。

- 前端：Vue 3 + Vite + Pinia + Vue Router
- 后端：Node.js + Express + Knex
- 数据库：SQLite（默认）/ MySQL / PostgreSQL
- 内置关卡：**287 关**，首次启动自动建库并写入

---

## 功能特性

- **5 大练习体系**：键位练习、英文打字、中文打字、小鹤双拼、编程语言
- **小鹤双拼编码直打**：展示汉字、拼音与双拼编码，键盘同步高亮下一键与韵母映射
- **随机字符训练**：键位分类内置 3 个每次重新生成内容的随机关卡
- **实时反馈**：速度、正确率、输入字符、用时、进度条、按键音效、指法提示
- **成绩与排行**：单关排行榜（全部 / 近 7 天）、周榜、个人纪录
- **练习计划**：把关卡加入计划并设置目标次数
- **自定义文章**：粘贴自己的练习文本，自动识别中英文 / 代码
- **账号体系**：邮箱注册登录、GitHub OAuth、个人中心
- **管理后台**：用户管理、封禁、角色调整、关卡标题 / 描述 / 正文编辑
- **主题**：浅色 / 深色 / 跟随系统

---

## 快速开始

### 环境要求

- Node.js 20+（推荐）
- npm 10+
- 可选：MySQL 8+ 或 PostgreSQL 14+

### 安装与启动

```bash
# 1. 安装依赖（npm workspaces，会同时安装 web 与 server）
npm install

# 2. 准备环境变量
#   Windows PowerShell
Copy-Item server/.env.example server/.env
#   macOS / Linux
cp server/.env.example server/.env

# 3. 启动开发服务（前端 5173 + API 3001）
npm run dev
```

访问：

- 前端：http://localhost:5173
- API：http://localhost:3001
- 健康检查：http://localhost:3001/api/health

### 生产构建与启动

```bash
npm run build   # 构建前端到 web/dist
npm start       # 启动 API，同时托管 web/dist
```

生产模式下直接访问 http://localhost:3001 即可。

---

## 环境变量

配置文件位于 `server/.env`（参考 `server/.env.example`）。

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `3001` | API 端口 |
| `FRONTEND_URL` | `http://localhost:5173` | GitHub OAuth 成功后回跳的前端地址 |
| `JWT_SECRET` | 自动生成 | 留空时自动生成并保存到 `server/data/jwt-secret`；手动设置时至少 32 位随机字符 |
| `DB_CLIENT` | `sqlite` | `sqlite` / `mysql` / `pg` |
| `DB_HOST` | `127.0.0.1` | MySQL / PostgreSQL 地址 |
| `DB_PORT` | `3306` / `5432` | 数据库端口 |
| `DB_USER` | `root` / `postgres` | 数据库用户 |
| `DB_PASSWORD` | 空 | 数据库密码 |
| `DB_NAME` | `keyflow` | 数据库名 |
| `GITHUB_CLIENT_ID` | 空 | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | 空 | GitHub OAuth App Secret |
| `GITHUB_CALLBACK_URL` | `http://localhost:${PORT}/api/auth/github/callback` | OAuth 回调地址，生产环境必须设为 API 域名 |

前端可选配置 `web/.env`：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `VITE_API_BASE` | 空 | API 根地址；留空使用同源 `/api`，分域部署时填写如 `https://api.example.com` |

API 跨域默认只允许 `FRONTEND_URL` 与本地开发地址（`localhost:5173`、`localhost:3001`），其他来源不会返回 CORS 响应头。

GitHub OAuth 回调地址填写：

```text
# 本地
http://localhost:3001/api/auth/github/callback
# 生产
https://你的API域名/api/auth/github/callback
```

生产环境必须在 `server/.env` 中同步设置：

```env
GITHUB_CALLBACK_URL=https://你的API域名/api/auth/github/callback
```

未配置 GitHub OAuth 时，点击登录页的 GitHub 按钮会提示未启用。

安全策略：OAuth state 绑定一次性 HttpOnly Cookie；若 GitHub 邮箱已对应一个本地密码账号，不会自动合并，而是提示使用邮箱和密码登录。

---

## 数据库与关卡同步

### 数据库选择

- 默认使用 SQLite，零配置，数据文件：`server/data/keyflow.db`
- 切换 MySQL / PostgreSQL：修改 `server/.env` 中的 `DB_CLIENT` 与连接信息后重启
- 首次启动会自动创建数据表

### 关卡自动入库

关卡定义全部写在源码中，服务启动时 `server/src/db.js` 的 `initDb()` 会：

1. 检查 `levels` 表，插入缺失的内置关卡
2. 按内容中的 `index` 重排已有内置关卡
3. **不覆盖**管理后台已编辑过的标题、描述与正文

因此新项目 / 新数据库首次启动即自带全部关卡，无需手动执行 SQL 或种子脚本。

### 管理员账号

系统不再内置默认管理员账号。**首个注册的账号（邮箱注册或 GitHub 首次登录）会自动成为管理员**，可直接进入 `/admin` 管理后台。

- 之后注册的账号默认为普通用户
- 旧版本中使用公开默认密码创建的演示管理员，会在启动时自动移除；若库中还有其他正常用户，最早注册的用户会被提升为管理员
- 生产环境请设置强随机 `JWT_SECRET`，并妥善保管管理员账号

---

## 内置关卡体系

| 分类 | ID | 关卡数 | 说明 |
| --- | --- | --- | --- |
| 键位练习 | `keys` | 15 | 基准键、左右手强化、上下排、数字符号、双手交替、3 个随机关卡 |
| 英文打字 | `english` | 80 | 20 组主题词汇 + 48 篇短文 + 原有基础关卡 |
| 中文打字 | `chinese` | 80 | 高频字、主题词、240 个成语、古诗、短文 |
| 小鹤双拼 | `shuangpin` | 32 | 从声母、韵母到长句，含易混声母 / 韵母专项 |
| 编程语言 | `code` | 80 | JavaScript 14、TypeScript 14、Python 14、Java 13、C 13、SQL 12 |

### 内容文件

| 文件 | 作用 |
| --- | --- |
| `server/src/content/index.js` | 分类、基础关卡、关卡排序与导出 |
| `server/src/content/extra-levels.js` | 早期扩展关卡（键位、英文、中文、双拼、代码） |
| `server/src/content/generated-levels.js` | 生成式扩展：英文 68、中文 68、代码 44、随机键位 3 |
| `server/src/lib/shuangpin.js` | 小鹤双拼编码生成 |
| `server/src/lib/random-keys.js` | 随机键位文本生成 |

### 新增一个普通关卡

在对应内容文件中追加对象，然后重启服务即可自动入库：

```js
{
  id: 'english-81',        // 全局唯一
  category: 'english',     // keys | english | chinese | shuangpin | code
  index: 81,               // 分类内排序
  title: '关卡标题',
  description: '关卡说明',
  difficulty: 2,           // 1-4
  text: '要练习的文本内容',
}
```

双拼关卡额外需要与文本逐字对应的拼音数组：

```js
{
  id: 'shuangpin-33',
  category: 'shuangpin',
  index: 33,
  title: '新双拼关卡',
  description: '说明',
  difficulty: 3,
  text: '中国打字',
  pinyin: ['zhong', 'guo', 'da', 'zi'],
}
```

服务端会用 `buildShuangpinTokens()` 自动生成每个字的双拼编码（`zh/ch/sh → v/i/u`，`ü → v`）。

编程关卡额外提供：

```js
lang: 'javascript',
langName: 'JavaScript',
```

### 随机字符关卡

`keys-random-home`、`keys-random-alpha`、`keys-random-mixed` 三关的正文不在数据库里固定，而是在每次请求 `/api/levels/:id` 时动态生成：

- `keys-random-home`：`asdf jkl;` 基准键
- `keys-random-alpha`：a-z 全字母
- `keys-random-mixed`：字母 + 数字 + 符号

练习页在随机关卡中按 `Esc`、结算后「再练一次」都会重新拉取一关新字符。

---

## 页面路由

| 路径 | 页面 | 权限 |
| --- | --- | --- |
| `/` | 首页 | 公开 |
| `/practice` | 练习体系总览 | 公开 |
| `/practice/:category` | 分类关卡列表 | 公开 |
| `/practice/:category/:levelId` | 打字练习 | 公开 |
| `/leaderboard` | 排行榜 | 公开 |
| `/login` / `/register` | 登录 / 注册 | 公开 |
| `/auth/callback` | GitHub 登录回调 | 公开 |
| `/custom` | 自定义文章 | 登录 |
| `/custom/practice/:id` | 自定义文章练习 | 登录 |
| `/plans` | 练习计划 | 登录 |
| `/profile` | 个人中心 | 登录 |
| `/admin` | 管理后台 | 管理员 |

---

## API 概览

所有接口以 `/api` 开头。需要登录的接口通过请求头携带 JWT：

```http
Authorization: Bearer <token>
```

### 系统

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查（数据库、GitHub 配置状态） |

### 认证

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/register` | 注册（email、username、password） |
| POST | `/api/auth/login` | 登录，返回 token 与用户信息 |
| GET | `/api/auth/me` | 当前用户（需登录） |
| GET | `/api/auth/github/status` | GitHub OAuth 是否启用 |
| GET | `/api/auth/github` | 跳转 GitHub 授权 |
| GET | `/api/auth/github/callback` | GitHub 回调，成功后跳回前端 |

规则：邮箱唯一；用户名 2-24 字符；密码至少 6 位。

### 关卡内容

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/categories` | 全部分类与关卡元信息 |
| GET | `/api/categories/:id` | 单分类关卡列表 |
| GET | `/api/levels/:id` | 关卡详情、双拼 tokens、下一关 ID |

### 成绩

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/results` | 保存成绩（需登录） |
| GET | `/api/results/me?limit=50` | 我的最近成绩（需登录） |
| GET | `/api/results/stats/me` | 我的统计汇总（需登录） |

提交成绩字段：`category`、`levelId`、`customTextId`、`wpm`、`cpm`、`accuracy`、`durationMs`、`chars`、`errors`。

### 排行榜

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/leaderboard?levelId=:id&period=all\|week` | 单关排行（前 20） |
| GET | `/api/leaderboard/weekly` | 近 7 天全站周榜（前 10） |

### 自定义文章（需登录）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/texts` | 我的文章列表 |
| POST | `/api/texts` | 新建文章 |
| GET | `/api/texts/:id` | 文章详情 |
| PUT | `/api/texts/:id` | 更新文章 |
| DELETE | `/api/texts/:id` | 删除文章 |

### 练习计划（需登录）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/plans` | 我的计划（含进度） |
| POST | `/api/plans` | 新建计划（最多 20 个关卡） |
| DELETE | `/api/plans/:id` | 删除计划 |

### 键位统计（需登录）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/key-stats` | 我的键位统计 |
| POST | `/api/key-stats` | 增量同步键位统计 |
| DELETE | `/api/key-stats` | 清空我的键位统计 |

`POST` 请求体示例：`{ "stats": [{ "key": "a", "correct": 12, "errors": 1, "totalMs": 2400 }] }`。服务端按 `user_id + key_char` 累加正确次数、错误次数与反应总时长；未登录时统计保存在浏览器本地。

### 管理后台（需管理员）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/admin/overview` | 概览统计 |
| GET | `/api/admin/users?page=&pageSize=&search=` | 用户列表 |
| PATCH | `/api/admin/users/:id` | 修改角色 / 封禁状态 |
| DELETE | `/api/admin/users/:id` | 删除用户 |
| GET | `/api/admin/levels` | 全部关卡 |
| PATCH | `/api/admin/levels/:id` | 编辑标题 / 描述 / 正文 |

---

## 计分规则

- 中文分类使用 **CPM（字/分钟）**，其余分类使用 **WPM（词/分钟）**
- 正确率 = `(总按键数 - 错误次数) / 总按键数 × 100%`
- 未登录也可练习，但成绩不会保存、不进入排行榜
- 单关成绩保存后返回：是否个人纪录、当前排名、个人最佳
- 小鹤双拼按编码字符计分，同样使用 WPM

---

## 目录结构

```text
Typing Practice/
├─ package.json              # workspaces 与统一脚本
├─ server/
│  ├─ .env.example
│  ├─ data/                  # SQLite 数据文件（git 忽略）
│  └─ src/
│     ├─ index.js            # Express 入口，生产环境托管 web/dist
│     ├─ config.js           # 端口、JWT、数据库、GitHub 配置
│     ├─ db.js               # 建表、关卡同步、旧演示账号清理
│     ├─ content/            # 关卡内容
│     ├─ lib/                # 认证、双拼编码、随机关卡、异步包装
│     └─ routes/             # auth / content / results / leaderboard / texts / plans / admin
└─ web/
   ├─ public/logo.svg        # 品牌 Logo
   ├─ index.html
   └─ src/
      ├─ components/         # 键盘、双拼字块、打字区、结果弹窗等
      ├─ views/              # 首页、练习、排行、计划、自定义、个人中心、管理后台
      ├─ stores/             # 认证与设置
      ├─ lib/                # API、音效、格式化、双拼映射
      └─ styles/             # 设计系统与主题变量
```

---

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 同时启动 API（3001）与前端（5173） |
| `npm run dev:server` | 仅启动 API |
| `npm run dev:web` | 仅启动前端 |
| `npm run build` | 构建前端到 `web/dist` |
| `npm start` | 生产模式启动 API 并托管前端 |

---

## 部署提示

1. 修改 `server/.env` 中的数据库配置；`JWT_SECRET` 可留空自动生成，多实例部署请显式设置同一强密钥
2. 执行 `npm run build`
3. 执行 `npm start`（默认监听 3001，可通过 `PORT` 调整）
4. 使用 Nginx 等反向代理时，将全部请求转发到 Node 服务即可；前端为 History 路由，需要回退到 `index.html`
5. GitHub OAuth 的 callback 地址需与 `GITHUB_CALLBACK_URL` / 实际域名一致
6. 生产环境建议使用 MySQL 或 PostgreSQL，并定期备份数据

### 前后端分域部署

如果前端与 API 不在同一个域名：

1. 服务端设置 `FRONTEND_URL=https://你的前端域名`（同时作为允许的 CORS 来源）
2. 前端构建前设置 `VITE_API_BASE=https://你的 API 域名`，例如：

```bash
# Windows PowerShell
$env:VITE_API_BASE='https://api.example.com'; npm run build
# macOS / Linux
VITE_API_BASE=https://api.example.com npm run build
```

3. GitHub OAuth 的回调地址仍指向 API 域名：`https://api.example.com/api/auth/github/callback`
4. 若前后端同域部署（Express 托管 `web/dist`），`VITE_API_BASE` 留空即可

---

## 常见问题

**端口被占用**

修改 `server/.env` 的 `PORT`，或结束占用 3001 / 5173 的进程。

**数据库在哪里**

默认 SQLite 文件为 `server/data/keyflow.db`，该目录已在 `.gitignore` 中。

**新增关卡没有出现**

确认服务已重启；`initDb()` 只在服务启动时执行关卡同步。

**修改了内置关卡正文但没生效**

同步策略只插入缺失关卡、不覆盖已有内容，这是为了避免覆盖管理后台的编辑。需要改动已入库关卡时，请在 `/admin` 中编辑或直接更新数据库。

**GitHub 登录提示未启用**

未配置 `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`，或回调地址不正确。

**双拼编码看起来不对**

检查该关卡的 `pinyin` 数组是否与 `text` 逐字对应；韵母映射见 `server/src/lib/shuangpin.js`。
