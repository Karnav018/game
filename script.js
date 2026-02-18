const messages = [
    "You're amazing!",
    "Thanks for the wishes!",
    "Best day ever!",
    "Cheers to you!",
    "Feeling loved! ❤️",
    "You rock!",
    "Big hugs! 🤗",
    "Thank you!"
];

const emojis = ['🎂', '🎁', '❤️', '🎈', '🎉', '🧁'];

// DOM Elements
const gameContainer = document.getElementById('game-container');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const messageDisplay = document.getElementById('message-display');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreEl = document.getElementById('final-score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

// Game State
let score = 0;
let lives = 3;
let isPlaying = false;
let gameLoop;
let spawnLoop;

// Config
let baseFallSpeed = 3;
const spawnRate = 800; // ms

// Start Game
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

function startGame() {
    score = 0;
    lives = 3;
    baseFallSpeed = 3;
    scoreEl.innerText = score;
    livesEl.innerText = lives;

    isPlaying = true;
    startScreen.classList.remove('active');
    gameOverScreen.classList.remove('active');
    messageDisplay.innerText = "CATCH THEM!";

    // Clear existing items
    document.querySelectorAll('.falling-item').forEach(el => el.remove());

    spawnLoop = setInterval(spawnItem, spawnRate);
    gameLoop = requestAnimationFrame(updateGame);
}

function spawnItem() {
    if (!isPlaying) return;

    const el = document.createElement('div');
    el.classList.add('falling-item');
    el.innerText = emojis[Math.floor(Math.random() * emojis.length)];

    // Random Position
    const maxX = window.innerWidth - 60;
    el.style.left = Math.random() * maxX + 'px';
    el.style.top = '-60px';

    // Custom properties for movement
    // Increase speed slightly as score goes up
    const speedMultiplier = 1 + (score / 50);
    el.dataset.speed = (baseFallSpeed + Math.random() * 2) * speedMultiplier;
    el.dataset.y = -60;

    // Interaction
    el.addEventListener('pointerdown', (e) => catchItem(e, el));

    gameContainer.appendChild(el);
}

function updateGame() {
    if (!isPlaying) return;

    const items = document.querySelectorAll('.falling-item');

    items.forEach(item => {
        let y = parseFloat(item.dataset.y);
        const speed = parseFloat(item.dataset.speed);

        y += speed;
        item.dataset.y = y;
        item.style.top = y + 'px';

        // Check if out of bounds (Missed!)
        if (y > window.innerHeight) {
            item.remove();
            loseLife();
        }
    });

    if (isPlaying) {
        requestAnimationFrame(updateGame);
    }
}

function loseLife() {
    if (!isPlaying) return;

    lives--;
    livesEl.innerText = lives;

    // Visual feedback for losing life
    gameContainer.classList.add('shake');
    setTimeout(() => gameContainer.classList.remove('shake'), 300);

    if (lives <= 0) {
        endGame();
    }
}

function catchItem(e, el) {
    if (!isPlaying) return;

    // Prevent double catch
    if (el.classList.contains('caught')) return;
    el.classList.add('caught');

    // Score
    score++;
    scoreEl.innerText = score;

    // Haptic if available
    if (navigator.vibrate) navigator.vibrate(10);

    // Message
    const msg = messages[Math.floor(Math.random() * messages.length)];
    messageDisplay.innerText = msg;
    messageDisplay.classList.remove('pop');
    void messageDisplay.offsetWidth; // Trigger reflow
    messageDisplay.classList.add('pop');

    // Particle Effect at click position
    createParticles(e.clientX, e.clientY);

    // Remove item
    el.remove();
}

function createParticles(x, y) {
    for (let i = 0; i < 5; i++) {
        const p = document.createElement('div');
        p.classList.add('particle');
        p.innerText = '✨';
        p.style.left = x + 'px';
        p.style.top = y + 'px';

        // Random drift
        const tx = (Math.random() - 0.5) * 100;
        const ty = (Math.random() - 1) * 100;
        p.style.transform = `translate(${tx}px, ${ty}px)`;

        gameContainer.appendChild(p);
        setTimeout(() => p.remove(), 1000);
    }
}

function endGame() {
    isPlaying = false;
    clearInterval(spawnLoop);
    cancelAnimationFrame(gameLoop);

    finalScoreEl.innerText = score;
    gameOverScreen.classList.add('active');

    // Confetti shower
    const interval = setInterval(() => {
        if (!gameOverScreen.classList.contains('active')) clearInterval(interval);
        createParticles(Math.random() * window.innerWidth, window.innerHeight);
    }, 200);
}
