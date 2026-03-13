# 🪵 敲木鱼小游戏

一个简单有趣的敲木鱼小游戏，支持多用户账号体系和数据持久化。

## ✨ 功能特性

1. **前端交互**
   - 点击木鱼播放动画效果
   - Web Audio API 合成的木鱼音效
   - "+1" 飘字特效
   - 粒子动画和涟漪效果
   - 支持空格键快捷敲击

2. **数据持久化**
   - 使用 JSON 文件存储用户数据
   - 自动保存敲击次数
   - 页面刷新不丢失数据
   - 自动恢复登录状态

3. **账号体系**
   - 简单的用户名登录系统
   - 区分不同用户的敲击记录
   - 功德排行榜（Top 10）
   - 每个用户独立计数

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动服务器

```bash
npm start
```

服务器将在 http://localhost:3000 启动

### 开发模式（热重载）

```bash
npm run dev
```

## 📦 技术栈

### 后端
- **Node.js** - 运行环境
- **Express** - Web 框架
- **Body-Parser** - 请求体解析
- **fs** - 文件系统（数据持久化）

### 前端
- **原生 HTML/CSS/JavaScript** - 无框架依赖
- **Web Audio API** - 音效合成
- **CSS3 动画** - 流畅的视觉效果

## 📁 项目结构

```
.
├── server.js           # 后端服务器
├── package.json        # 项目配置
├── data.json          # 用户数据文件（自动生成）
├── README.md          # 项目说明
└── public/            # 前端静态资源
    ├── index.html     # 主页面
    ├── style.css      # 样式文件
    └── app.js         # 前端逻辑
```

## 🎮 使用说明

1. **登录**：输入用户名（法号）进入游戏
2. **敲木鱼**：点击木鱼或按空格键敲击
3. **查看排行榜**：点击右上角🏆图标查看排行
4. **退出登录**：点击右上角🚪图标退出

## 🌟 API 接口

### POST /api/login
用户登录/注册
```json
请求: { "username": "用户名" }
响应: { "success": true, "user": {...} }
```

### GET /api/user/:username
获取用户数据
```json
响应: { "success": true, "user": {...} }
```

### POST /api/knock
增加敲击次数
```json
请求: { "username": "用户名" }
响应: { "success": true, "count": 123 }
```

### GET /api/leaderboard
获取排行榜（Top 10）
```json
响应: { "success": true, "leaderboard": [...] }
```

## 🎨 特色功能

- **纯 CSS 绘制的木鱼**：无需图片素材
- **Web Audio 音效**：动态生成的木鱼音
- **流畅动画**：CSS3 动画 + requestAnimationFrame
- **响应式设计**：支持桌面和移动端
- **本地自动登录**：使用 localStorage 记住用户

## 📝 数据格式

数据存储在 `data.json` 文件中：

```json
{
  "users": {
    "用户名": {
      "username": "用户名",
      "count": 123,
      "createdAt": "2026-03-13T...",
      "lastLoginAt": "2026-03-13T...",
      "lastKnockAt": "2026-03-13T..."
    }
  }
}
```

## 🔧 配置

修改 `server.js` 中的 PORT 变量可以更改端口：

```javascript
const PORT = 3000; // 修改为你想要的端口
```

## 🙏 祝福语

南无阿弥陀佛 🙏
功德无量，福慧增长 ✨
