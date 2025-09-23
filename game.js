const c=document.getElementById("game");
const ctx=c.getContext("2d");
const scoreEl=document.getElementById("score");
const bestEl=document.getElementById("best");
const startBtn=document.getElementById("startBtn");
const restartBtn=document.getElementById("restartBtn");

let w=c.width,h=c.height;
let dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
function fit(){
  dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
  c.width=Math.floor(480*dpr);
  c.height=Math.floor(720*dpr);
  w=c.width;h=c.height;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.scale(dpr,dpr);
}
fit();
window.addEventListener("resize",fit);

let keys=new Set();
window.addEventListener("keydown",e=>{
  if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","w","a","s","d","W","A","S","D"].includes(e.key))e.preventDefault();
  keys.add(e.key)
});
window.addEventListener("keyup",e=>keys.delete(e.key));

function rand(a,b){return Math.random()*(b-a)+a}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}

class Player{
  constructor(){
    this.w=24;this.h=24; // 主角縮小
    this.x=240-this.w/2;this.y=640;
    this.vx=0;this.vy=0;this.speed=5.2;
    this.color="#8ef9f3";
  }
  update(){
    let mvx=0,mvy=0;
    if(keys.has("ArrowLeft")||keys.has("a")||keys.has("A"))mvx-=1;
    if(keys.has("ArrowRight")||keys.has("d")||keys.has("D"))mvx+=1;
    if(keys.has("ArrowUp")||keys.has("w")||keys.has("W"))mvy-=1;
    if(keys.has("ArrowDown")||keys.has("s")||keys.has("S"))mvy+=1;

    this.vx=mvx*this.speed;
    this.vy=mvy*this.speed;

    this.x=clamp(this.x+this.vx,0,480-this.w);
    this.y=clamp(this.y+this.vy,0,720-this.h);
  }
  draw(){
    ctx.fillStyle=this.color;
    ctx.fillRect(this.x,this.y,this.w,this.h);
  }
}

class Block{
  constructor(speed){
    this.w=rand(24,54);this.h=this.w;
    this.x=rand(0,480-this.w);this.y=-this.h;
    this.vy=speed;this.color="#ff7ab6";
  }
  update(){this.y+=this.vy}
  off(){return this.y>760}
  draw(){ctx.fillStyle=this.color;ctx.fillRect(this.x,this.y,this.w,this.h)}
}

let player,blocks,score,best=Number(localStorage.getItem("fv_best")||0),spawnT,gameOn,over;

// === 背景顏色漸變 ===
function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n)-3, Math.min(9-k(n), 1)));
  return [255*f(0), 255*f(8), 255*f(4)];
}
function rgbToStr(rgb) {
  return `rgb(${Math.floor(rgb[0])},${Math.floor(rgb[1])},${Math.floor(rgb[2])})`;
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
let bgTimer=0;
let currentRGB=[15,16,32]; // 初始顏色 #0f1020
let targetRGB=[15,16,32];

function bg(dt) {
  bgTimer += dt;
  if (bgTimer > 10000) { // 每 10 秒挑新顏色
    bgTimer = 0;
    let h = Math.floor(Math.random()*360);
    let s = 50 + Math.random()*30; // 50–80%
    let l = 15 + Math.random()*15; // 15–30%
    targetRGB = hslToRgb(h,s,l);
  }
  currentRGB = currentRGB.map((c,i)=> lerp(c, targetRGB[i], 0.005));
  ctx.fillStyle = rgbToStr(currentRGB);
  ctx.fillRect(0,0,480,720);
}

function reset(){
  player=new Player();
  blocks=[];
  score=0;
  spawnT=0;
  gameOn=false;
  over=false;
  updateHUD();
}
function updateHUD(){
  scoreEl.textContent=`Score: ${score}`;
  bestEl.textContent=`Best: ${best}`;
}
function collide(a,b){
  return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y
}
function spawn(speed){blocks.push(new Block(speed))}
function drawGrid(){
  ctx.globalAlpha=0.07;
  ctx.strokeStyle="#ffffff";
  ctx.lineWidth=1;
  for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(i*40,0);ctx.lineTo(i*40,720);ctx.stroke()}
  for(let j=0;j<24;j++){ctx.beginPath();ctx.moveTo(0,j*30);ctx.lineTo(480,j*30);ctx.stroke()}
  ctx.globalAlpha=1;
}

let raf,last=0,timer=0,baseSpeed=1.2; // 基礎速度下調

function loop(ts){
  if(!last)last=ts;
  const dt=Math.min(32,ts-last);
  last=ts;

  bg(dt);
  drawGrid();

  if(gameOn){
    timer+=dt;
    spawnT+=dt;
    if(spawnT>Math.max(260-Math.floor(score/8)*8,90)){
      spawn(baseSpeed+score*0.01);
      spawnT=0;
    }
    player.update();
    player.draw();
    for(let i=blocks.length-1;i>=0;i--){
      const b=blocks[i];
      b.update();b.draw();
      if(collide(player,b)){gameOver();break}
      if(b.off()){blocks.splice(i,1);score+=1;updateHUD()}
    }
  }else{
    player.draw();
    drawSplash();
  }
  if(!over)raf=requestAnimationFrame(loop)
}

function drawSplash(){
  ctx.fillStyle="#e6e6e6";
  ctx.font="16px 'Press Start 2P'";
  ctx.textAlign="center";
  ctx.fillText("Press Start",240,360)
}
function gameOver(){
  over=true;gameOn=false;
  cancelAnimationFrame(raf);
  best=Math.max(best,score);
  localStorage.setItem("fv_best",String(best));
  updateHUD();
  showModal();
}
function showModal(){
  const m=document.createElement("div");
  m.className="modal";
  m.innerHTML=`<div class="modal-card"><h3 class="modal-title">Game Over</h3><div class="modal-score">Score: ${score} · Best: ${best}</div><button id="again">Play Again</button></div>`;
  document.body.appendChild(m);
  document.getElementById("again").onclick=()=>{m.remove();restart()}
}
function start(){
  if(over)return;
  gameOn=true;
  startBtn.classList.add("hide");
  restartBtn.classList.add("hide");
}
function restart(){
  reset();
  gameOn=true;
  startBtn.classList.add("hide");
  restartBtn.classList.add("hide");
  last=0;timer=0;
  raf=requestAnimationFrame(loop);
}
startBtn.onclick=()=>{if(!gameOn){gameOn=true;startBtn.classList.add("hide");restartBtn.classList.add("hide")}}
restartBtn.onclick=restart;

reset();
raf=requestAnimationFrame(loop);
