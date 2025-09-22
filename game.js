const c=document.getElementById("game");
const ctx=c.getContext("2d");
const scoreEl=document.getElementById("score");
const bestEl=document.getElementById("best");
const startBtn=document.getElementById("startBtn");
const restartBtn=document.getElementById("restartBtn");
let w=c.width,h=c.height;let dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
function fit(){dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));c.width=Math.floor(480*dpr);c.height=Math.floor(720*dpr);w=c.width;h=c.height;ctx.setTransform(1,0,0,1,0,0);ctx.scale(dpr,dpr)}
fit();
window.addEventListener("resize",fit);
let keys=new Set();
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","a","d","A","D"].includes(e.key))e.preventDefault();keys.add(e.key)});
window.addEventListener("keyup",e=>keys.delete(e.key));
function rand(a,b){return Math.random()*(b-a)+a}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
class Player{constructor(){this.w=36;this.h=36;this.x=240-this.w/2;this.y=640;this.v=0;this.speed=5.2;this.color="#8ef9f3"}update(){let mv=0;if(keys.has("ArrowLeft")||keys.has("a")||keys.has("A"))mv-=1;if(keys.has("ArrowRight")||keys.has("d")||keys.has("D"))mv+=1;this.v=mv*this.speed;this.x=clamp(this.x+this.v,0,480-this.w)}draw(){ctx.fillStyle=this.color;ctx.fillRect(this.x,this.y,this.w,this.h)}}
class Block{constructor(speed){this.w=rand(24,54);this.h=this.w;this.x=rand(0,480-this.w);this.y=-this.h;this.vy=speed;this.color="#ff7ab6"}update(){this.y+=this.vy}off(){return this.y>760}draw(){ctx.fillStyle=this.color;ctx.fillRect(this.x,this.y,this.w,this.h)}}
let player,blocks,score,best=Number(localStorage.getItem("fv_best")||0),spawnT,gameOn,over;
function reset(){player=new Player();blocks=[];score=0;spawnT=0;gameOn=false;over=false;updateHUD()}
function updateHUD(){scoreEl.textContent=`Score: ${score}`;bestEl.textContent=`Best: ${best}`}
function collide(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function spawn(speed){blocks.push(new Block(speed))}
function bg(){const g=ctx.createLinearGradient(0,0,0,720);g.addColorStop(0,"#0f1020");g.addColorStop(1,"#1a1b38");ctx.fillStyle=g;ctx.fillRect(0,0,480,720)}
function drawGrid(){ctx.globalAlpha=0.07;ctx.strokeStyle="#ffffff";ctx.lineWidth=1;for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(i*40,0);ctx.lineTo(i*40,720);ctx.stroke()}for(let j=0;j<24;j++){ctx.beginPath();ctx.moveTo(0,j*30);ctx.lineTo(480,j*30);ctx.stroke()}ctx.globalAlpha=1}
function loop(ts){if(!last)last=ts;const dt=Math.min(32,ts-last);last=ts;bg();drawGrid();if(gameOn){timer+=dt;spawnT+=dt;if(spawnT>Math.max(260- Math.floor(score/8)*8,90)){spawn(baseSpeed+score*0.01);spawnT=0}player.update();player.draw();for(let i=blocks.length-1;i>=0;i--){const b=blocks[i];b.update();b.draw();if(collide(player,b)){gameOver();break}if(b.off()){blocks.splice(i,1);score+=1;updateHUD()}}}
else{player.draw();drawSplash()}if(!over)raf=requestAnimationFrame(loop)}
let raf,last=0,timer=0,baseSpeed=2.2;
function drawSplash(){ctx.fillStyle="#e6e6e6";ctx.font="16px 'Press Start 2P'";ctx.textAlign="center";ctx.fillText("Press Start",240,360)}
function gameOver(){over=true;gameOn=false;cancelAnimationFrame(raf);best=Math.max(best,score);localStorage.setItem("fv_best",String(best));updateHUD();showModal()}
function showModal(){const m=document.createElement("div");m.className="modal";m.innerHTML=`<div class="modal-card"><h3 class="modal-title">Game Over</h3><div class="modal-score">Score: ${score} · Best: ${best}</div><button id="again">Play Again</button></div>`;document.body.appendChild(m);document.getElementById("again").onclick=()=>{m.remove();restart()}}
function start(){if(over)return;gameOn=true;startBtn.classList.add("hide");restartBtn.classList.add("hide")}
function restart(){reset();gameOn=true;startBtn.classList.add("hide");restartBtn.classList.add("hide");last=0;timer=0;raf=requestAnimationFrame(loop)}
startBtn.onclick=()=>{if(!gameOn){gameOn=true;startBtn.classList.add("hide");restartBtn.classList.add("hide")}}
restartBtn.onclick=restart
reset();
raf=requestAnimationFrame(loop);