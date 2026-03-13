// =============================================
// 状态管理
// =============================================
let currentUser = null;
let isKnocking = false;
const MERIT_EMOJIS = ['🌸', '✨', '💫', '🌟', '⭐', '🌈', '🎋', '🍀'];
const MERIT_TEXTS = ['+1', '功德+1', '阿弥陀佛', '善哉善哉', '+功德'];

// =============================================
// 音效系统（使用 Web Audio API 合成木鱼音）
// =============================================
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playMuyuSound() {
  try {
    const ctx = getAudioContext();

    // 木鱼的主要频率
    const frequencies = [800, 600, 900];
    
    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(freq * 0.4, ctx.currentTime + 0.3);

        gainNode.gain.setValueAtTime(0.4 - index * 0.1, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.4);
      }, index * 10);
    });

    // 添加轻微的打击声
    const bufferSize = ctx.sampleRate * 0.1;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.15, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

    noiseSource.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSource.start(ctx.currentTime);

  } catch (e) {
    console.warn('音效播放失败:', e);
  }
}

// =============================================
// 动画效果
// =============================================

// 木鱼敲击动画
function playKnockAnimation() {
  const muyu = document.getElementById('muyu');
  muyu.classList.remove('knock-animation');
  
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      muyu.classList.add('knock-animation');
      setTimeout(() => {
        muyu.classList.remove('knock-animation');
      }, 300);
    });
  });
}

// 创建涟漪效果
function createRipple() {
  const container = document.getElementById('ripple-container');
  const ripple = document.createElement('div');
  ripple.className = 'ripple';
  container.appendChild(ripple);

  setTimeout(() => {
    ripple.remove();
  }, 700);
}

// 创建飘字效果
function createFloatText() {
  const container = document.getElementById('float-container');
  const floatText = document.createElement('div');
  floatText.className = 'float-text';
  
  // 随机选择飘出的文字
  const randomIndex = Math.floor(Math.random() * MERIT_TEXTS.length);
  floatText.textContent = MERIT_TEXTS[randomIndex];
  
  // 随机位置（木鱼周围）
  const offsetX = (Math.random() - 0.5) * 160 + 50;
  const startY = 80 + (Math.random() - 0.5) * 60;
  floatText.style.left = `${offsetX}px`;
  floatText.style.top = `${startY}px`;
  
  container.appendChild(floatText);
  
  setTimeout(() => {
    floatText.remove();
  }, 1000);
}

// 创建粒子效果（偶尔触发）
function createParticles() {
  const container = document.getElementById('particles-container');
  const count = Math.floor(Math.random() * 3) + 2;
  
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.textContent = MERIT_EMOJIS[Math.floor(Math.random() * MERIT_EMOJIS.length)];
      
      // 随机起始位置（集中在木鱼周围）
      const muyuRect = document.getElementById('muyu').getBoundingClientRect();
      const x = muyuRect.left + muyuRect.width / 2 + (Math.random() - 0.5) * 100;
      const y = muyuRect.top + muyuRect.height / 2 + (Math.random() - 0.5) * 80;
      
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.animationDuration = `${1.5 + Math.random()}s`;
      particle.style.animationDelay = `${Math.random() * 0.3}s`;
      
      container.appendChild(particle);
      
      setTimeout(() => {
        particle.remove();
      }, 3000);
    }, i * 100);
  }
}

// 更新功德计数动画
function updateMeritCount(count) {
  const el = document.getElementById('merit-count');
  el.textContent = count.toLocaleString('zh-CN');
  el.style.animation = 'none';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.style.animation = 'numberPulse 0.3s ease';
    });
  });
}

// =============================================
// 敲击主逻辑
// =============================================
async function knockMuyu() {
  if (isKnocking || !currentUser) return;
  
  isKnocking = true;
  
  // 1. 播放动画
  playKnockAnimation();
  
  // 2. 播放音效
  playMuyuSound();
  
  // 3. 创建涟漪
  createRipple();
  
  // 4. 飘字效果
  createFloatText();
  
  // 5. 随机触发粒子
  if (Math.random() < 0.3) {
    createParticles();
  }
  
  // 6. 乐观更新UI（不等待接口）
  currentUser.count++;
  updateMeritCount(currentUser.count);
  
  // 7. 调用后端接口
  try {
    const res = await fetch('/api/knock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: currentUser.username })
    });
    const data = await res.json();
    if (data.success) {
      currentUser.count = data.count;
      updateMeritCount(data.count);
    }
  } catch (e) {
    console.warn('敲击记录保存失败，稍后重试:', e);
  }
  
  // 冷却时间（防止过于频繁的请求）
  setTimeout(() => {
    isKnocking = false;
  }, 100);
}

// 绑定键盘事件（空格键也能敲）
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && document.getElementById('game-screen').classList.contains('hidden') === false) {
    e.preventDefault();
    knockMuyu();
  }
});

// =============================================
// 账号系统
// =============================================
async function login() {
  const input = document.getElementById('username-input');
  const username = input.value.trim();
  
  if (!username) {
    shakeInput(input);
    return;
  }

  const btn = document.getElementById('login-btn');
  btn.textContent = '进入中...';
  btn.disabled = true;

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username })
    });
    
    const data = await res.json();
    
    if (data.success) {
      currentUser = data.user;
      // 保存到本地存储（页面刷新自动登录）
      localStorage.setItem('muyu_username', username);
      
      showGameScreen();
    } else {
      showError(data.error || '登录失败');
    }
  } catch (e) {
    showError('网络错误，请检查服务器是否启动');
  } finally {
    btn.textContent = '开始敲木鱼';
    btn.disabled = false;
  }
}

// 自动恢复登录状态
async function autoLogin() {
  const savedUsername = localStorage.getItem('muyu_username');
  if (!savedUsername) return;

  try {
    const res = await fetch(`/api/user/${encodeURIComponent(savedUsername)}`);
    const data = await res.json();
    
    if (data.success) {
      currentUser = data.user;
      showGameScreen();
    } else {
      localStorage.removeItem('muyu_username');
    }
  } catch (e) {
    console.warn('自动登录失败:', e);
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem('muyu_username');
  
  document.getElementById('game-screen').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('username-input').value = '';
}

// =============================================
// 界面切换
// =============================================
function showGameScreen() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  document.getElementById('display-username').textContent = currentUser.username;
  updateMeritCount(currentUser.count);
  
  // 粒子欢迎效果
  setTimeout(() => {
    createParticles();
  }, 300);
}

function shakeInput(input) {
  input.style.animation = 'none';
  input.style.border = '2px solid #e53e3e';
  
  let pos = 0;
  const shakeAnim = setInterval(() => {
    pos = pos === 0 ? 8 : 0;
    input.style.transform = pos ? `translateX(${Math.random() > 0.5 ? pos : -pos}px)` : '';
    pos++;
    if (pos > 6) {
      clearInterval(shakeAnim);
      input.style.transform = '';
      input.style.border = '2px solid #e0e0e0';
    }
  }, 50);
  
  input.placeholder = '请输入法号';
  setTimeout(() => {
    input.placeholder = '输入你的法号（用户名）';
  }, 2000);
}

function showError(msg) {
  const btn = document.getElementById('login-btn');
  const originalText = btn.textContent;
  btn.textContent = msg;
  btn.style.background = 'linear-gradient(135deg, #e53e3e 0%, #c53030 100%)';
  setTimeout(() => {
    btn.textContent = '开始敲木鱼';
    btn.style.background = '';
  }, 2000);
}

// =============================================
// 排行榜
// =============================================
async function showLeaderboard() {
  const modal = document.getElementById('leaderboard-modal');
  modal.classList.remove('hidden');
  
  const list = document.getElementById('leaderboard-list');
  list.innerHTML = '<div class="loading">⏳ 加载中...</div>';
  
  try {
    const res = await fetch('/api/leaderboard');
    const data = await res.json();
    
    if (data.success && data.leaderboard.length > 0) {
      const rankEmojis = ['🥇', '🥈', '🥉'];
      
      list.innerHTML = data.leaderboard
        .map((item) => `
          <div class="leaderboard-item ${item.rank <= 3 ? 'top-' + item.rank : ''}">
            <span class="rank">${item.rank <= 3 ? rankEmojis[item.rank - 1] : item.rank}</span>
            <span class="leaderboard-username">${escapeHtml(item.username)}</span>
            <span class="leaderboard-count">${item.count.toLocaleString('zh-CN')} 次</span>
          </div>
        `)
        .join('');
    } else {
      list.innerHTML = '<div class="loading">暂无数据</div>';
    }
  } catch (e) {
    list.innerHTML = '<div class="loading">加载失败，请重试</div>';
  }
}

function closeLeaderboard() {
  document.getElementById('leaderboard-modal').classList.add('hidden');
}

// XSS防护
function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// =============================================
// 事件绑定
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  // 登录按钮
  document.getElementById('login-btn').addEventListener('click', login);
  
  // 输入框回车登录
  document.getElementById('username-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') login();
  });

  // 退出登录
  document.getElementById('logout-btn').addEventListener('click', logout);
  
  // 排行榜
  document.getElementById('leaderboard-btn').addEventListener('click', showLeaderboard);
  
  // 尝试自动登录
  autoLogin();
});
