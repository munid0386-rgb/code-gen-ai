import { Playground } from "./types";

export const TEMPLATES: Playground[] = [
  {
    id: "space-catcher",
    name: "Canvas Star Catcher Game",
    description: "An interactive, arcade-style HTML5 Canvas game with animated stars, score keeping, and dynamic physics.",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    activeFileId: "index-html",
    files: [
      {
        id: "index-html",
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Star Catcher</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background: linear-gradient(135deg, #0f0c20 0%, #15102a 50%, #060214 100%);
      color: #fff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
    }
    #game-container {
      position: relative;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 10px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1);
      backdrop-filter: blur(10px);
    }
    canvas {
      display: block;
      background: #0b071e;
      border-radius: 8px;
    }
    .hud {
      display: flex;
      justify-content: space-between;
      width: 100%;
      padding: 8px 16px;
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #a78bfa;
    }
    .overlay {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(11, 7, 30, 0.85);
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      opacity: 1;
      transition: opacity 0.3s;
    }
    .hidden {
      display: none !important;
    }
    button {
      background: linear-gradient(90deg, #8b5cf6 0%, #ec4899 100%);
      border: none;
      color: white;
      padding: 12px 32px;
      font-size: 16px;
      font-weight: bold;
      border-radius: 8px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(139, 92, 246, 0.6);
    }
    h2 {
      margin-top: 0;
      color: #ec4899;
      text-shadow: 0 0 10px rgba(236, 72, 153, 0.5);
    }
    p {
      color: #9ca3af;
      margin-bottom: 24px;
      text-align: center;
      max-width: 300px;
    }
  </style>
</head>
<body>
  <div id="game-container">
    <div class="hud">
      <span id="score-label">Score: 0</span>
      <span id="lives-label">Lives: ❤️❤️❤️</span>
    </div>
    <canvas id="gameCanvas" width="500" height="400"></canvas>
    
    <div id="start-overlay" class="overlay">
      <h2>Star Catcher</h2>
      <p>Move your mouse / drag your finger to catch the glowing neon stars. Avoid the dark asteroids!</p>
      <button id="start-btn">PLAY GAME</button>
    </div>
    <div id="gameover-overlay" class="overlay hidden">
      <h2 style="color: #ef4444;">Game Over</h2>
      <p id="final-score">Final Score: 0</p>
      <button id="restart-btn">TRY AGAIN</button>
    </div>
  </div>

  <script src="game.js"></script>
</body>
</html>`
      },
      {
        id: "game-js",
        name: "game.js",
        language: "javascript",
        content: `const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let score = 0;
let lives = 3;
let gameOver = false;
let gameActive = false;

// Player Basket
const basket = {
  x: canvas.width / 2 - 40,
  y: canvas.height - 30,
  width: 80,
  height: 15,
  color: '#8b5cf6'
};

// Falling Items (Stars and Asteroids)
let items = [];
const itemTypes = {
  STAR: 'star',
  ASTEROID: 'asteroid'
};

function createItem() {
  const isAsteroid = Math.random() < 0.25;
  items.push({
    x: Math.random() * (canvas.width - 20) + 10,
    y: -20,
    speed: Math.random() * 2 + 1.5 + (score * 0.05),
    size: isAsteroid ? Math.random() * 12 + 10 : 8,
    type: isAsteroid ? itemTypes.ASTEROID : itemTypes.STAR,
    color: isAsteroid ? '#ef4444' : '#f59e0b',
    glow: isAsteroid ? 'rgba(239, 68, 68, 0.5)' : 'rgba(245, 158, 11, 0.8)'
  });
}

// Particle effects
let particles = [];
function createExplosion(x, y, color) {
  for (let i = 0; i < 12; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      size: Math.random() * 3 + 1,
      alpha: 1,
      decay: Math.random() * 0.03 + 0.02,
      color: color
    });
  }
}

// Mouse/Touch Tracking
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const root = document.documentElement;
  const mouseX = e.clientX - rect.left;
  basket.x = Math.max(0, Math.min(canvas.width - basket.width, mouseX - basket.width / 2));
});

// Mobile Touch Control
canvas.addEventListener('touchmove', (e) => {
  if (e.touches.length > 0) {
    const rect = canvas.getBoundingClientRect();
    const touchX = e.touches[0].clientX - rect.left;
    basket.x = Math.max(0, Math.min(canvas.width - basket.width, touchX - basket.width / 2));
    e.preventDefault();
  }
}, { passive: false });

function update() {
  if (!gameActive || gameOver) return;

  // Spawning
  if (Math.random() < 0.03) {
    createItem();
  }

  // Update Items
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    item.y += item.speed;

    // Collision check with basket
    if (
      item.y + item.size >= basket.y &&
      item.x >= basket.x - 5 &&
      item.x <= basket.x + basket.width + 5
    ) {
      if (item.type === itemTypes.STAR) {
        score += 10;
        createExplosion(item.x, item.y, '#f59e0b');
        document.getElementById('score-label').textContent = 'Score: ' + score;
      } else {
        lives--;
        createExplosion(item.x, item.y, '#ef4444');
        updateLivesHUD();
        if (lives <= 0) {
          triggerGameOver();
        }
      }
      items.splice(i, 1);
      continue;
    }

    // Missed item
    if (item.y - item.size > canvas.height) {
      if (item.type === itemTypes.STAR) {
        lives--;
        updateLivesHUD();
        createExplosion(item.x, canvas.height - 5, '#6b7280');
        if (lives <= 0) {
          triggerGameOver();
        }
      }
      items.splice(i, 1);
    }
  }

  // Update Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= p.decay;
    if (p.alpha <= 0) {
      particles.splice(i, 1);
    }
  }
}

function updateLivesHUD() {
  let hearts = '';
  for (let i = 0; i < 3; i++) {
    hearts += i < lives ? '❤️' : '🖤';
  }
  document.getElementById('lives-label').textContent = 'Lives: ' + hearts;
}

function triggerGameOver() {
  gameOver = true;
  document.getElementById('final-score').textContent = 'Final Score: ' + score;
  document.getElementById('gameover-overlay').classList.remove('hidden');
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background Grid details
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
  ctx.lineWidth = 1;
  const gridSize = 40;
  for (let x = 0; x < canvas.width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Draw Particles
  particles.forEach(p => {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Draw Basket
  ctx.save();
  ctx.shadowBlur = 15;
  ctx.shadowColor = basket.color;
  ctx.fillStyle = basket.color;
  ctx.beginPath();
  ctx.roundRect(basket.x, basket.y, basket.width, basket.height, 6);
  ctx.fill();
  
  // Basket Rim Accent
  ctx.fillStyle = '#fff';
  ctx.fillRect(basket.x + 4, basket.y + 2, basket.width - 8, 2);
  ctx.restore();

  // Draw Items
  items.forEach(item => {
    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = item.glow;
    ctx.fillStyle = item.color;
    
    if (item.type === itemTypes.STAR) {
      // Draw standard star shape
      drawStar(ctx, item.x, item.y, 5, item.size, item.size / 2);
    } else {
      // Draw asteroid shape
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.size, 0, Math.PI * 2);
      ctx.fill();
      // Asteroid texture detail
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.arc(item.x - 3, item.y - 2, item.size / 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
}

function drawStar(context, cx, cy, spikes, outerRadius, innerRadius) {
  let rot = Math.PI / 2 * 3;
  let x = cx;
  let y = cy;
  let step = Math.PI / spikes;

  context.beginPath();
  context.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius;
    y = cy + Math.sin(rot) * outerRadius;
    context.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    context.lineTo(x, y);
    rot += step;
  }
  context.lineTo(cx, cy - outerRadius);
  context.closePath();
  context.fill();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Button Events
document.getElementById('start-btn').addEventListener('click', () => {
  document.getElementById('start-overlay').classList.add('hidden');
  gameActive = true;
  score = 0;
  lives = 3;
  items = [];
  updateLivesHUD();
});

document.getElementById('restart-btn').addEventListener('click', () => {
  document.getElementById('gameover-overlay').classList.add('hidden');
  gameOver = false;
  gameActive = true;
  score = 0;
  lives = 3;
  items = [];
  document.getElementById('score-label').textContent = 'Score: 0';
  updateLivesHUD();
});

// Start loop
gameLoop();`
      }
    ]
  },
  {
    id: "glass-card",
    name: "Tailwind UI Glass Profile",
    description: "A gorgeous modern glassmorphic profile card using dynamic Tailwind utility classes, hover state interactive highlights, and SVG glowing meshes.",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    activeFileId: "profile-html",
    files: [
      {
        id: "profile-html",
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Glass Profile Card</title>
  <script src="https://unpkg.com/@tailwindcss/browser@4"></script>
  <style>
    body {
      background: #020617;
      background-image: 
        radial-gradient(at 0% 0%, rgba(99, 102, 241, 0.15) 0px, transparent 50%),
        radial-gradient(at 100% 100%, rgba(236, 72, 153, 0.15) 0px, transparent 50%);
    }
  </style>
</head>
<body class="flex items-center justify-center min-h-screen text-slate-200">
  <div class="relative max-w-sm w-full mx-4">
    <!-- Outer Glowing Ambient Aura -->
    <div class="absolute -inset-1 rounded-2xl bg-gradient-to-r from-indigo-500 to-pink-500 opacity-20 blur-xl transition duration-1000 group-hover:opacity-30"></div>
    
    <!-- Card Frame -->
    <div class="relative rounded-2xl border border-white/10 bg-slate-950/40 p-8 backdrop-blur-xl shadow-2xl text-center">
      <!-- Profile Picture -->
      <div class="relative inline-block mb-6">
        <div class="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 to-pink-500 blur-sm"></div>
        <div class="relative w-24 h-24 rounded-full border-2 border-white/20 overflow-hidden flex items-center justify-center bg-slate-900">
          <!-- Styled Developer Avatar -->
          <svg class="w-16 h-16 text-indigo-400" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
          </svg>
        </div>
      </div>

      <!-- User Bio -->
      <h3 class="text-xl font-bold tracking-tight text-white mb-1">Aria Vance</h3>
      <p class="text-xs font-mono text-indigo-400 uppercase tracking-widest mb-4">Frontend Architect</p>
      <p class="text-sm text-slate-400 mb-6 leading-relaxed">
        Designing spatial immersive systems, custom design tokens, and fluid creative-code playgrounds. Let's make something beautiful.
      </p>

      <!-- Grid Statistics -->
      <div class="grid grid-cols-3 gap-2 py-4 mb-6 border-y border-white/5 font-mono">
        <div>
          <div class="text-base font-bold text-white">4.9k</div>
          <div class="text-[10px] text-slate-500 uppercase">Followers</div>
        </div>
        <div>
          <div class="text-base font-bold text-white">124</div>
          <div class="text-[10px] text-slate-500 uppercase">Projects</div>
        </div>
        <div>
          <div class="text-base font-bold text-white">42</div>
          <div class="text-[10px] text-slate-500 uppercase">Shaders</div>
        </div>
      </div>

      <!-- Action Button -->
      <button onclick="alert('Connecting on AI Network!')" class="w-full bg-white/5 border border-white/10 hover:bg-white/10 text-white hover:text-indigo-300 py-2.5 px-4 rounded-xl font-medium text-sm tracking-wide transition-all duration-300 shadow-md">
        SEND CONVERGE INVITATION
      </button>
    </div>
  </div>
</body>
</html>`
      }
    ]
  },
  {
    id: "js-sort-vis",
    name: "Sorting Algorithm Simulator",
    description: "An algorithm runner that executes sorting scripts and outputs complete step-by-step console charts and comparisons.",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    activeFileId: "sorting-js",
    files: [
      {
        id: "sorting-js",
        name: "sorting.js",
        language: "javascript",
        content: `// Sorting Algorithm Simulator
// This script runs Bubble Sort, Quick Sort, and Selection Sort 
// and logs a visual step-by-step comparison to the Console!

const data = [12, 5, 23, 8, 1, 16];
console.log("🎮 Starting Sorting Algorithm Simulator...");
console.log("Original Unsorted Array:", JSON.stringify(data));
console.log("-----------------------------------------");

// Helper to draw simple ASCII progress bar
function getProgressBar(val, max = 25) {
  const barsCount = Math.floor(val);
  return "█".repeat(barsCount) + "░".repeat(max - barsCount) + " (" + val + ")";
}

// 1. Bubble Sort
function bubbleSort(arr) {
  console.log("\\n🔍 RUNNING BUBBLE SORT:");
  let stepData = [...arr];
  let comparisons = 0;
  let swaps = 0;
  
  for (let i = 0; i < stepData.length; i++) {
    for (let j = 0; j < stepData.length - i - 1; j++) {
      comparisons++;
      if (stepData[j] > stepData[j+1]) {
        swaps++;
        // Swap
        let temp = stepData[j];
        stepData[j] = stepData[j+1];
        stepData[j+1] = temp;
        
        console.log(\`Swap \${stepData[j+1]} ↔ \${stepData[j]}: \`, JSON.stringify(stepData));
      }
    }
  }
  console.log("✅ Bubble Sort Done!");
  console.log(\`Stats: \${comparisons} comparisons, \${swaps} swaps\`);
  return stepData;
}

// 2. Selection Sort with Visual Charting
function selectionSort(arr) {
  console.log("\\n🔍 RUNNING SELECTION SORT WITH CHART:");
  let stepData = [...arr];
  
  for (let i = 0; i < stepData.length; i++) {
    let minIdx = i;
    for (let j = i + 1; j < stepData.length; j++) {
      if (stepData[j] < stepData[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      let temp = stepData[i];
      stepData[i] = stepData[minIdx];
      stepData[minIdx] = temp;
    }
    // Print custom visual graph row
    console.log(\`Step \${i+1} sorted slice: \`, JSON.stringify(stepData));
  }
  return stepData;
}

const bubbleResult = bubbleSort(data);
const selectionResult = selectionSort(data);

console.log("\\n=========================================");
console.log("📊 COMPARISON SUMMARY:");
console.log("Bubble Sort Result:   ", JSON.stringify(bubbleResult));
console.log("Selection Sort Result:", JSON.stringify(selectionResult));
console.log("=========================================");
console.log("\\n🚀 Render Visual Bars of the result:");
bubbleResult.forEach(num => {
  console.log(\`[\${num.toString().padStart(2, ' ')}]\`, getProgressBar(num));
});
`
      }
    ]
  }
];
