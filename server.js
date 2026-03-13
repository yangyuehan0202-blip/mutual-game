const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const os = require('os');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;

// 数据库路径：优先使用环境变量（云部署时挂载持久化磁盘），否则用本地
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'muyu.db');

// ─── 初始化数据库 ───────────────────────────────────────────
const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    username    TEXT PRIMARY KEY,
    count       INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL,
    last_login  TEXT NOT NULL,
    last_knock  TEXT
  )
`);

// ─── 中间件 ─────────────────────────────────────────────────
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── 用户登录 / 注册 ─────────────────────────────────────────
app.post('/api/login', (req, res) => {
  const username = (req.body.username || '').trim();
  if (!username) {
    return res.status(400).json({ error: '用户名不能为空' });
  }

  const now = new Date().toISOString();
  const existing = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

  if (!existing) {
    db.prepare(
      'INSERT INTO users (username, count, created_at, last_login) VALUES (?, 0, ?, ?)'
    ).run(username, now, now);
  } else {
    db.prepare('UPDATE users SET last_login = ? WHERE username = ?').run(now, username);
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  res.json({ success: true, user: formatUser(user) });
});

// ─── 获取用户数据 ────────────────────────────────────────────
app.get('/api/user/:username', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username);
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }
  res.json({ success: true, user: formatUser(user) });
});

// ─── 增加敲击次数 ────────────────────────────────────────────
app.post('/api/knock', (req, res) => {
  const username = (req.body.username || '').trim();
  if (!username) {
    return res.status(400).json({ error: '用户名不能为空' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }

  const now = new Date().toISOString();
  db.prepare(
    'UPDATE users SET count = count + 1, last_knock = ? WHERE username = ?'
  ).run(now, username);

  const updated = db.prepare('SELECT count FROM users WHERE username = ?').get(username);
  res.json({ success: true, count: updated.count });
});

// ─── 排行榜（前10名）────────────────────────────────────────
app.get('/api/leaderboard', (req, res) => {
  const rows = db.prepare(
    'SELECT username, count FROM users ORDER BY count DESC LIMIT 10'
  ).all();

  const leaderboard = rows.map((row, i) => ({
    rank: i + 1,
    username: row.username,
    count: row.count,
  }));

  res.json({ success: true, leaderboard });
});

// ─── 工具函数 ────────────────────────────────────────────────
function formatUser(row) {
  return {
    username: row.username,
    count: row.count,
    createdAt: row.created_at,
    lastLoginAt: row.last_login,
    lastKnockAt: row.last_knock || null,
  };
}

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// ─── 启动 ────────────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  const localIP = getLocalIP();
  console.log(`🎮 敲木鱼服务器已启动！`);
  console.log(`─────────────────────────────────────`);
  console.log(`💻 本机:    http://localhost:${PORT}`);
  console.log(`📱 局域网:  http://${localIP}:${PORT}`);
  console.log(`─────────────────────────────────────`);
  console.log(`💾 数据库: ${DB_PATH}`);
});
