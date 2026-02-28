// 番茄钟应用 - 核心逻辑

// 配置
const WORK_TIME = 25 * 60;  // 25分钟（秒）
const BREAK_TIME = 5 * 60;  // 5分钟（秒）

// 状态
let timeLeft = WORK_TIME;
let isRunning = false;
let isWorkMode = true;
let timerId = null;
let cycleCount = 0;

// DOM 元素
const timerDisplay = document.getElementById('timer');
const statusDisplay = document.getElementById('status');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const cycleCountDisplay = document.getElementById('cycleCount');

// 格式化时间显示
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// 更新显示
function updateDisplay() {
    timerDisplay.textContent = formatTime(timeLeft);
    statusDisplay.textContent = isWorkMode ? '工作中' : '休息中';
    statusDisplay.className = `status ${isWorkMode ? 'work' : 'break'}`;

    // 切换背景色
    if (isWorkMode) {
        document.body.classList.remove('break-mode');
    } else {
        document.body.classList.add('break-mode');
    }
}

// 播放提示音
function playSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();

    // 创建一个简单的提示音
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);

    // 播放三次
    setTimeout(() => {
        const osc2 = audioContext.createOscillator();
        const gain2 = audioContext.createGain();
        osc2.connect(gain2);
        gain2.connect(audioContext.destination);
        osc2.frequency.value = 800;
        osc2.type = 'sine';
        gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        osc2.start(audioContext.currentTime);
        osc2.stop(audioContext.currentTime + 0.5);
    }, 600);
}

// 计时器滴答
function tick() {
    timeLeft--;
    updateDisplay();

    if (timeLeft <= 0) {
        playSound();

        if (isWorkMode) {
            // 工作结束，开始休息
            cycleCount++;
            cycleCountDisplay.textContent = cycleCount;
            isWorkMode = false;
            timeLeft = BREAK_TIME;
        } else {
            // 休息结束，开始工作
            isWorkMode = true;
            timeLeft = WORK_TIME;
        }

        updateDisplay();

        // 显示通知
        if (Notification.permission === 'granted') {
            new Notification(isWorkMode ? '休息结束！' : '工作完成！', {
                body: isWorkMode ? '开始新的番茄时间吧！' : '休息一下吧！',
                icon: '🍅'
            });
        }
    }
}

// 开始计时
function startTimer() {
    if (isRunning) return;

    isRunning = true;
    timerId = setInterval(tick, 1000);
    startBtn.style.display = 'none';
    pauseBtn.style.display = 'inline-block';

    // 请求通知权限
    if (Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// 暂停计时
function pauseTimer() {
    if (!isRunning) return;

    isRunning = false;
    clearInterval(timerId);
    timerId = null;
    startBtn.style.display = 'inline-block';
    pauseBtn.style.display = 'none';
}

// 重置计时器
function resetTimer() {
    pauseTimer();
    isWorkMode = true;
    timeLeft = WORK_TIME;
    updateDisplay();
    startBtn.style.display = 'inline-block';
    pauseBtn.style.display = 'none';
}

// 初始化
function init() {
    updateDisplay();
    pauseBtn.style.display = 'none';
}

// 页面加载完成后初始化
init();
