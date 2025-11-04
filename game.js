// Simple "Catch the Falling Stars" game
// Controls: left/right arrow or A/D, or touch left/right on mobile.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const highEl = document.getElementById('highscore');
const startBtn = document.getElementById('start');
const pauseBtn = document.getElementById('pause');
const soundBtn = document.getElementById('soundToggle');
const restartBtn = document.getElementById('restart');
const overlays = document.getElementById('overlays');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let game = null;

class Player {
  constructor() {
    this.width = 100;
    this.height = 16;
    this.x = (WIDTH - this.width) / 2;
    this.y = HEIGHT - this.height - 12;
    this.speed = 6;
    this.vx = 0;
  }
  moveLeft(){ this.vx = -this.speed; }
  moveRight(){ this.vx = this.speed; }
  stop(){ this.vx = 0; }
  update(){
    this.x += this.vx;
    if(this.x < 0) this.x = 0;
    if(this.x + this.width > WIDTH) this.x = WIDTH - this.width;
  }
  draw(){
    ctx.fillStyle = '#08f';
    roundRect(ctx, this.x, this.y, this.width, this.height, 6, true, false);
  }
}

class Item {
  constructor(x, size, speed) {
    this.x = x;
    this.y = -size;
    this.size = size;
    this.speed = speed;
    this.color = '#ffea00';
  }
  update(dt){ this.y += this.speed * dt; }
  draw(){
    ctx.fillStyle = this.color;
    star(ctx, this.x, this.y, this.size, 5);
  }
}

class Game {
  constructor(){
    this.player = new Player();
    this.items = [];
    this.score = 0;
    this.lives = 3;
    this.spawnTimer = 0;
    this.spawnInterval = 0.9; // seconds
    this.itemSpeed = 80; // pixels/sec
    this.last = performance.now();
    this.running = false;
    this.paused = false;
  }
  start(){
    this.running = true;
    this.items.length = 0;
    this.score = 0;
    this.lives = 3;
    this.spawnTimer = 0;
    this.last = performance.now();
    this.paused = false;
    loop();
    updateHUD();
  }
  stop(){ this.running = false; }
  update(){
  const now = performance.now();
  const dt = Math.min((now - this.last) / 1000, 0.05);
  this.last = now;
  if(this.paused) return; // don't advance while paused
    // spawn
    this.spawnTimer += dt;
    if(this.spawnTimer >= this.spawnInterval){
      this.spawnTimer -= this.spawnInterval;
      const size = randRange(12, 22);
      const x = randRange(size, WIDTH - size);
      const speed = this.itemSpeed + Math.random() * 60;
      this.items.push(new Item(x, size, speed));
    }
    // update items
    for(const it of this.items) it.update(dt);
    // player
    this.player.update();
    // collisions & remove offscreen
    for(let i = this.items.length - 1; i >= 0; --i){
      const it = this.items[i];
      if(it.y - it.size > HEIGHT){
        this.items.splice(i,1);
        this.lives -= 1;
        updateHUD();
        try{ playBeep(220,0.12,0.06); }catch(e){}
        if(this.lives <= 0){ this.running = false; }
        continue;
      }
      // simple collision: item within player's rect bounds
      if(it.y + it.size >= this.player.y && it.y - it.size <= this.player.y + this.player.height){
        if(it.x >= this.player.x - 4 && it.x <= this.player.x + this.player.width + 4){
          // caught
          this.items.splice(i,1);
          this.score += 10;
          updateHUD();
          try{ playBeep(880,0.06,0.05); }catch(e){}
          // speed up gradually
          this.itemSpeed *= 1.005;
        }
      }
    }
  }
  draw(){
    // clear
    ctx.clearRect(0,0,WIDTH,HEIGHT);
    // background subtle starfield
    drawStarfield();
    // items
    for(const it of this.items) it.draw();
    // player
    this.player.draw();
  }
}

// helpers
function randRange(a,b){ return a + Math.random() * (b-a); }

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  if (typeof stroke === 'undefined') stroke = true;
  if (typeof r === 'undefined') r = 5;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if(fill){ ctx.fill(); }
  if(stroke){ ctx.stroke(); }
}

function star(ctx, cx, cy, radius, spikes) {
  // simple star drawn as a filled polygon
  const rot = Math.PI / 2 * 3;
  const step = Math.PI / spikes;
  let x = cx, y = cy;
  ctx.beginPath();
  ctx.moveTo(cx, cy - radius);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot + i * step * 2) * radius;
    y = cy + Math.sin(rot + i * step * 2) * radius;
    ctx.lineTo(x, y);
    x = cx + Math.cos(rot + (i * 2 + 1) * step) * (radius * 0.5);
    y = cy + Math.sin(rot + (i * 2 + 1) * step) * (radius * 0.5);
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawStarfield(){
  // simple noise dots for background
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for(let i=0;i<8;i++){
    const x = (i*97) % WIDTH;
    const y = ((i*53)+ (performance.now()/50)) % HEIGHT;
    ctx.fillRect(x,y,2,2);
  }
}

function updateHUD(){ scoreEl.textContent = `Score: ${game.score}`; livesEl.textContent = `Lives: ${game.lives}`; }

// input handling
window.addEventListener('keydown', (e)=>{
  if(!game || !game.running) return;
  if(e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') game.player.moveLeft();
  if(e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') game.player.moveRight();
});
window.addEventListener('keyup', (e)=>{
  if(!game || !game.running) return;
  if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)) game.player.stop();
});

// mouse move to control paddle
canvas.addEventListener('mousemove', (e)=>{
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  if(!game || !game.running) return;
  // center paddle on mouse x
  game.player.x = Math.min(Math.max(0, mx - game.player.width/2), WIDTH - game.player.width);
});

// touch support
canvas.addEventListener('touchstart', (e)=>{ e.preventDefault(); handleTouch(e.touches[0]); });
canvas.addEventListener('touchmove', (e)=>{ e.preventDefault(); handleTouch(e.touches[0]); });
function handleTouch(t){ const rect = canvas.getBoundingClientRect(); const tx = t.clientX - rect.left; if(!game || !game.running) return; game.player.x = Math.min(Math.max(0, tx - game.player.width/2), WIDTH - game.player.width); }

startBtn.addEventListener('click', ()=>{
  startBtn.style.display='none';
  restartBtn.style.display='none';
  pauseBtn.style.display = 'inline-block';
  soundBtn.style.display = 'inline-block';
  game.start();
});

pauseBtn.addEventListener('click', ()=>{ togglePause(); });
soundBtn.addEventListener('click', ()=>{ toggleSound(); });

restartBtn.addEventListener('click', ()=>{
  startBtn.style.display='none';
  restartBtn.style.display='none';
  pauseBtn.style.display = 'inline-block';
  soundBtn.style.display = 'inline-block';
  game.start();
});

function togglePause(){ if(!game || !game.running) return; game.paused = !game.paused; if(game.paused){ pauseBtn.textContent = 'Resume'; showOverlay('Paused'); } else { pauseBtn.textContent = 'Pause'; hideOverlay(); game.last = performance.now(); } }

function showOverlay(text){ overlays.innerHTML = `<div class="overlay-box"><div class="overlay-inner">${text}</div></div>`; }
function hideOverlay(){ overlays.innerHTML = ''; }

// High-score persistence helpers
function loadHigh(){ const v = parseInt(localStorage.getItem('catch_high')||'0',10); return isNaN(v)?0:v; }
function saveHigh(v){ try{ localStorage.setItem('catch_high', String(v)); }catch(e){} }
function updateHighUI(){ highEl.textContent = `High: ${game.high || 0}`; }

// Audio helpers (WebAudio beeps)
let audioCtx = null; let soundOn = true;
function ensureAudio(){ if(audioCtx) return; try{ audioCtx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ audioCtx = null; } }
function playBeep(freq=440,dur=0.08,vol=0.08){ if(!soundOn) return; ensureAudio(); if(!audioCtx) return; const o = audioCtx.createOscillator(); const g = audioCtx.createGain(); o.type = 'sine'; o.frequency.value = freq; g.gain.value = vol; o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur); }
function toggleSound(){ soundOn = !soundOn; soundBtn.textContent = `Sound: ${soundOn? 'On':'Off'}`; if(soundOn) ensureAudio(); }

function loop(){
  if(!game) return;
  if(game.running){
    game.update();
    game.draw();
    if(game.paused){
      // overlay pause on canvas as fallback
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, HEIGHT/2 - 40, WIDTH, 90);
      ctx.fillStyle = '#fff';
      ctx.font = '22px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Paused', WIDTH/2, HEIGHT/2);
    }
    requestAnimationFrame(loop);
  } else {
    // game over
    game.draw();
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, HEIGHT/2 - 40, WIDTH, 90);
    ctx.fillStyle = '#fff';
    ctx.font = '22px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', WIDTH/2, HEIGHT/2);
    ctx.fillText(`Score: ${game.score}`, WIDTH/2, HEIGHT/2 + 30);
    // update high score
    if(game.score > (game.high || 0)){
      game.high = game.score;
      saveHigh(game.high);
      updateHighUI();
      ctx.fillText('New High Score!', WIDTH/2, HEIGHT/2 + 60);
      try{ playBeep(1200,0.16,0.08); }catch(e){}
    }
    restartBtn.style.display = 'inline-block';
  }
}

// init
game = new Game();
// load highscore and init UI state
game.high = loadHigh();
updateHUD();
updateHighUI();
pauseBtn.style.display = 'none';
soundBtn.style.display = 'none';
soundBtn.textContent = 'Sound: On';
hideOverlay();

// small polyfill for requestAnimationFrame in older browsers (rare)
(function(){
  var lastTime = 0;
  var vendors = ['ms','moz','webkit','o'];
  for(var x=0;x<vendors.length && !window.requestAnimationFrame;++x){
    window.requestAnimationFrame = window[vendors[x]+'RequestAnimationFrame'];
    window.cancelAnimationFrame = window[vendors[x]+'CancelAnimationFrame'] || window[vendors[x]+'CancelRequestAnimationFrame'];
  }
  if(!window.requestAnimationFrame) window.requestAnimationFrame = function(callback){ var currTime = new Date().getTime(); var timeToCall = Math.max(0,16 - (currTime - lastTime)); var id = window.setTimeout(function(){ callback(currTime + timeToCall); }, timeToCall); lastTime = currTime + timeToCall; return id; };
})();
