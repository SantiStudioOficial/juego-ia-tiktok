// El mueble de cada juego. Todos ocupan el mismo espacio, para que la fila, los textos y las manos caigan siempre en su lugar:
// techo de y=385 a 560, columnas en x=520 y x=1040, mostrador de y=1078 a 1358. Los colores los pone cada personaje.
const MUEBLES=(()=>{
const TAU=Math.PI*2,S='rgba(20,10,30,.28)',via=d=>new Path2D(d),caja=(x,y,w,h,r=0)=>{const p=new Path2D;p.roundRect(x,y,w,h,r);return p},circ=(x,y,r)=>{const p=new Path2D;p.arc(x,y,r,0,TAU);return p};
const astro=(x,y,q,n=4,h=.36)=>{const p=new Path2D;for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,l=i%2?q*h:q;p.lineTo(x+l*Math.cos(a),y+l*Math.sin(a))}p.closePath();return p};
function papel(c,p,k,dx=8,dy=10){if(dx||dy){c.save();c.translate(dx,dy);c.fillStyle=S;c.fill(p);c.restore()}c.fillStyle=k;c.fill(p)}
function raya(c,ps,w,k){c.lineWidth=w;c.lineCap=c.lineJoin='round';c.strokeStyle=k;c.beginPath();ps.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}
const LUZ=['#ffd23f','#ff7a59','#7fe3c4'];
function luces(c,T,fiesta,y=564){for(let i=0;i<13;i++){const x=490+i*49,q=y+Math.sin(i*Math.PI/3)*8,on=fiesta?Math.floor(T*9+i)%2:Math.sin(T*2.2+i*1.9)>-.5;c.fillStyle=on?LUZ[i%3]:'#3d3550';if(on){c.globalAlpha=.25;c.fill(circ(x,q,20));c.globalAlpha=1}c.fill(circ(x,q,9))}}
function mesa(c,q){papel(c,caja(486,1108,620,250,[10,0,0,10]),q.MOSTRADOR,-10,14);c.fillStyle='rgba(0,0,0,.24)';c.fillRect(486,1330,620,28)}
const barra=(c,q)=>papel(c,caja(466,1078,660,44,10),q.BARRA,-6,8);
const M={
 peticion:{
  atras(c,q){for(const x of[520,1040])papel(c,caja(x-14,500,28,640),q.POSTES);c.fillStyle='rgba(20,8,40,.42)';c.fillRect(534,500,492,620)},
  techo(c,q,T,f){const n=8,w=610/n,x0=480;for(let i=0;i<n;i++)papel(c,via(`M${x0+40+i*(w-9)} 388H${x0+40+(i+1)*(w-9)}L${x0+(i+1)*w} 504Q${x0+(i+.5)*w} ${552+Math.sin(T*2+i)*3} ${x0+i*w} 504Z`),i%2?q.TOLDO_2:q.TOLDO_1,0,12);luces(c,T,f)},
  frente(c,q){mesa(c,q);barra(c,q)},encima(){}},
 juez:{
  atras(c,q){c.fillStyle=q.POSTES;c.fillRect(520,540,520,580);c.fillStyle='rgba(12,6,24,.5)';c.fillRect(520,540,520,580);
   for(const x of[572,732,892]){c.fillStyle='rgba(255,255,255,.07)';c.fill(caja(x,596,136,330,8));c.fillStyle='rgba(0,0,0,.22)';c.fill(caja(x+12,608,112,306,6))}
   for(const x of[520,1040]){papel(c,caja(x-30,560,60,540),q.TOLDO_2,8,8);c.fillStyle='rgba(30,12,40,.13)';for(const d of[-19,-3,13])c.fill(caja(x+d,592,7,470,4));c.fillStyle='rgba(30,12,40,.12)';c.fillRect(x+20,560,10,540);
    papel(c,caja(x-42,1056,84,26,5),q.TOLDO_1,0,6);papel(c,caja(x-40,558,80,20,5),q.TOLDO_1,0,6)}},
  techo(c,q,T){papel(c,via('M462 508L780 384L1098 508Z'),q.TOLDO_1,0,12);c.fillStyle='rgba(0,0,0,.2)';c.fill(via('M548 494L780 404L1012 494Z'));papel(c,caja(462,504,640,46,6),q.TOLDO_2,0,12);c.fillStyle=q.BARRA;c.fillRect(462,538,640,12);
   for(let i=0;i<16;i++){c.fillStyle='rgba(30,12,40,.16)';c.fillRect(482+i*39,513,20,17)}
   // balanza que se mece
   const a=Math.sin(T*1.1)*.13;c.save();c.translate(780,424);raya(c,[[0,-2],[0,60]],7,q.BARRA);raya(c,[[-24,63],[24,63]],8,q.BARRA);c.fillStyle=q.BARRA;c.fill(circ(0,-4,8));c.save();c.rotate(a);raya(c,[[-54,4],[54,4]],6,q.BARRA);c.restore();
   for(const s of[-1,1]){const x=s*54*Math.cos(a),y=4+s*54*Math.sin(a);raya(c,[[x-16,y+28],[x,y],[x+16,y+28]],3,q.BARRA);c.fillStyle=q.BARRA;c.fill(via(`M${x-22} ${y+28}H${x+22}Q${x} ${y+50} ${x-22} ${y+28}Z`))}c.restore()},
  frente(c,q){mesa(c,q);c.lineWidth=5;c.strokeStyle='rgba(255,255,255,.2)';c.stroke(caja(498,1130,500,200,12));c.fillStyle='rgba(0,0,0,.16)';c.fill(caja(1012,1132,60,190,8));barra(c,q);papel(c,caja(452,1112,674,16,6),q.TOLDO_2,-4,6);
   papel(c,caja(446,1052,84,28,8),q.POSTES,4,5);c.fillStyle='rgba(255,255,255,.18)';c.fill(caja(452,1055,72,7,3))},encima(){}},
 adivino:{
  atras(c,q,T){c.fillStyle='#160c2e';c.fillRect(520,520,520,600);const g=c.createRadialGradient(770,800,40,770,800,330);g.addColorStop(0,'rgba(170,110,255,.42)');g.addColorStop(1,'rgba(170,110,255,0)');c.fillStyle=g;c.fillRect(520,520,520,600);
   for(const[x,y,r,f]of[[612,640,11,0],[930,620,9,1.4],[958,760,12,2.6],[596,772,8,3.8],[690,592,7,5],[850,596,8,.8]]){c.globalAlpha=.55+.45*Math.sin(T*1.8+f);c.fillStyle='#ffe9a8';c.fill(astro(x,y,r*1.5))}c.globalAlpha=1;
   for(const s of[-1,1]){c.save();c.translate(780,0);c.scale(s,1);const o=Math.sin(T*.9+s)*4;papel(c,via(`M150 520H300V1112H262Q276 1000 ${258+o} 892Q236 868 236 846Q${190+o} 700 150 520Z`),q.TOLDO_1,0,8);c.fillStyle='rgba(0,0,0,.17)';c.fill(via(`M196 520H222Q${238+o} 700 256 846H246Q${212+o} 700 196 520ZM262 520H284Q290 700 276 846H266Q274 700 262 520ZM268 900H282Q296 1000 290 1112H276Q284 1000 268 900Z`));papel(c,caja(232,842,74,24,10),q.BARRA,0,5);raya(c,[[250,866],[246,914]],7,q.BARRA);c.fillStyle=q.BARRA;c.fill(via('M236 910H256L262 944H230Z'));c.restore()}},
  techo(c,q,T,f){const n=8,x0=468,w=628/n;for(let i=0;i<n;i++){const a=x0+i*w,b=a+w,k=i%2?q.TOLDO_2:q.TOLDO_1,m=(x,t)=>780+(x-780)*t;c.fillStyle=k;c.fill(via(`M780 378Q${m(a,.42)} 452 ${a} 500H${b+.6}Q${m(b,.42)} 452 780 378Z`))}
   for(let i=0;i<n;i++){const a=x0+i*w;papel(c,via(`M${a} 496H${a+w}V524Q${a+w/2} ${574+Math.sin(T*2+i)*3} ${a} 524Z`),i%2?q.TOLDO_1:q.TOLDO_2,0,10);c.fillStyle=q.BARRA;c.fill(circ(a+w/2,553+Math.sin(T*2+i)*1.5,7))}c.fillStyle=q.BARRA;c.fillRect(x0,490,628,11);papel(c,astro(780,376,25,5,.46),q.BARRA,3,4);luces(c,T,f,588)},
  frente(c,q,T){let p='M486 1100H1110V1336';for(let x=1110;x>486;x-=52)p+=`Q${x-26} ${1378+Math.sin(T*1.6+x)*2} ${x-52} 1336`;papel(c,via(p+'Z'),q.MOSTRADOR,-10,12);c.fillStyle='rgba(0,0,0,.15)';for(const x of[1000,1052])c.fill(via(`M${x} 1122H${x+16}L${x+24} 1346H${x+4}Z`));
   c.fillStyle='rgba(0,0,0,.24)';c.fillRect(498,1330,520,26);c.fillStyle=q.BARRA;for(const[x,y,r]of[[498,1150,9],[498,1310,9],[1006,1310,11],[1028,1160,13],[1050,1240,9]])c.fill(astro(x,y,r));barra(c,q)},
  // bola de cristal sobre la mesa
  encima(c,q,T,habla){c.save();c.translate(770,1016);const b=.35+.2*Math.sin(T*2)+habla*.35;c.globalAlpha=Math.min(.7,b);c.fillStyle='#b98bff';c.fill(circ(0,0,78));c.globalAlpha=1;papel(c,via('M-44 66L-32 40H32L44 66Z'),q.POSTES,4,5);const g=c.createRadialGradient(-18,-20,6,0,0,58);g.addColorStop(0,'#f3e4ff');g.addColorStop(.45,'#a678f0');g.addColorStop(1,'#4b2a93');c.fillStyle=g;c.fill(circ(0,0,56));c.save();c.clip(circ(0,0,54));c.strokeStyle='rgba(255,255,255,.34)';c.lineWidth=7;c.lineCap='round';for(let i=0;i<3;i++){c.beginPath();c.arc(Math.sin(T*.8+i*2)*14,Math.cos(T*.6+i)*12,18+i*13,T*.9+i*2,T*.9+i*2+1.9);c.stroke()}c.restore();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-22,-27,13,7,-.7,0,TAU);c.fill();c.fillStyle='#ffe9a8';c.fill(astro(12,8,13+habla*7));c.restore()}}};
return M})();
