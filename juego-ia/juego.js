{
const cv=document.getElementById('esc'),c=cv.getContext('2d'),W=1080,H=1920,TAU=Math.PI*2;
const az=(a,b)=>a+Math.random()*(b-a),uno=a=>a[Math.floor(Math.random()*a.length)],lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const ROT='Rotulo, Georgia, serif',TXT='Rubik, sans-serif';
let T=0;                                   // segundos de la escena
// ---- Tiempo: esperas y movimientos que avanzan con la escena ----
const tareas=new Set();
const espera=s=>new Promise(r=>tareas.add({fin:T+s,r}));
const mueve=(o,meta,s,curva=t=>t*t*(3-2*t))=>new Promise(r=>{const ini={};for(const k in meta)ini[k]=o[k];tareas.add({o,meta,ini,t0:T,s,curva,fin:T+s,r})});
const rebote=t=>1+2.7*(t-1)**3+1.7*(t-1)**2;
function avanzar(){for(const k of[...tareas]){if(k.o){const p=lim((T-k.t0)/k.s,0,1),q=k.curva(p);for(const n in k.meta)k.o[n]=k.ini[n]+(k.meta[n]-k.ini[n])*q}if(T>=k.fin){tareas.delete(k);k.r()}}}
// ---- Dibujo de papel recortado ----
const S='rgba(20,10,30,.28)';
function papel(p,color,dx=8,dy=10){if(dx||dy){c.save();c.translate(dx,dy);c.fillStyle=S;c.fill(p);c.restore()}c.fillStyle=color;c.fill(p)}
const circ=(x,y,r)=>{const p=new Path2D;p.arc(x,y,r,0,TAU);return p};
const caja=(x,y,w,h,r=0)=>{const p=new Path2D;p.roundRect(x,y,w,h,r);return p};
const via=d=>new Path2D(d);
const astro=(x,y,q,n=4,h=.36)=>{const p=new Path2D;for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,l=i%2?q*h:q;p.lineTo(x+l*Math.cos(a),y+l*Math.sin(a))}p.closePath();return p};
const CORAZON=via('M0 30C-46 0-34-34-14-32Q-3-31 0-20Q3-31 14-32C34-34 46 0 0 30Z');
function letra(t,x,y,px,color,f=TXT,al='center',peso=700){c.font=`${f===ROT?400:peso} ${px}px ${f}`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=color;c.fillText(t,x,y)}
function renglones(t,ancho,px,f=TXT,peso=700){c.font=`${f===ROT?400:peso} ${px}px ${f}`;const r=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(c.measureText(n).width>ancho&&l){r.push(l);l=w}else l=n}r.push(l);return r}
function trazo(ps,ancho,color){c.lineWidth=ancho;c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.beginPath();c.moveTo(...ps[0]);ps.length===3?c.quadraticCurveTo(...ps[1],...ps[2]):c.lineTo(...ps[1]);c.stroke()}
function lienzo(w,h,fn){const l=document.createElement('canvas');l.width=w;l.height=h;fn(l.getContext('2d'));return l}
// ---- Fotos de perfil de ejemplo ----
function carita(bg,piel,pelo,tipo){return lienzo(200,200,g=>{
 g.fillStyle=bg;g.fillRect(0,0,200,200);
 if(tipo==='letra'){g.fillStyle='#fff';g.font='700 110px '+TXT;g.textAlign='center';g.fillText(pelo,100,138);return}
 if(tipo==='gato'){g.fillStyle=pelo;g.beginPath();g.moveTo(38,30);g.lineTo(88,66);g.lineTo(112,66);g.lineTo(162,30);g.lineTo(170,120);g.arc(100,118,70,0,Math.PI);g.fill();g.fillStyle='#ffd23f';for(const x of[72,128]){g.beginPath();g.ellipse(x,108,15,18,0,0,TAU);g.fill()}g.fillStyle='#111';for(const x of[72,128]){g.beginPath();g.ellipse(x,108,5,16,0,0,TAU);g.fill()}g.fillStyle='#f48aa0';g.beginPath();g.moveTo(90,134);g.lineTo(110,134);g.lineTo(100,146);g.fill();return}
 g.fillStyle=uno(['#fff1d6','#123049','#e8512f','#0c7a63']);g.beginPath();g.ellipse(100,212,82,58,0,0,TAU);g.fill();
 if(tipo==='largo'){g.fillStyle=pelo;g.beginPath();g.roundRect(36,34,128,150,60);g.fill()}
 g.fillStyle=piel;g.fillRect(82,130,36,40);g.beginPath();g.ellipse(100,100,48,56,0,0,TAU);g.fill();
 g.fillStyle=pelo;g.beginPath();
 if(tipo==='chino')for(let i=0;i<8;i++){const a=Math.PI*(1+i/7);g.moveTo(100+50*Math.cos(a),80+40*Math.sin(a));g.arc(100+48*Math.cos(a),80+40*Math.sin(a),24,0,TAU)}
 else{g.moveTo(48,96);g.quadraticCurveTo(44,30,104,32);g.quadraticCurveTo(160,34,152,98);g.quadraticCurveTo(140,62,100,66);g.quadraticCurveTo(66,68,48,96)}g.fill();
 g.fillStyle='#24131a';for(const x of[82,118]){g.beginPath();g.arc(x,102,5.5,0,TAU);g.fill()}
 g.strokeStyle='#24131a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(100,116,16,.35,Math.PI-.35);g.stroke()})}
const ROPA=['#ffb000','#1f8a9c','#e8512f','#8bc34a','#7b4bb7','#f27ba5','#2b59c3'];
// ---- Objetos: regalos, sellos y cartas ----
const DIB={
 moneda(){papel(circ(0,0,62),'#e0a100');c.fillStyle='#ffd23f';c.fill(circ(0,0,50));letra('$',0,24,68,'#a86f00')},
 carrito(){papel(via('M-86 20Q-86-14-50-16L-28-52Q-22-60-8-60L30-60Q44-60 50-48L64-16Q88-12 88 20Z'),'#e8512f');c.fillStyle='#bfe6ee';c.fill(via('M-34-18L-16-46L2-46L2-18ZM12-18L12-46L32-46L46-18Z'));for(const x of[-46,46]){c.fillStyle='#222';c.fill(circ(x,22,22));c.fillStyle='#fff1d6';c.fill(circ(x,22,9))}trazo([[88,0],[112,0]],8,'#ffd23f');trazo([[112,-16],[112,16]],8,'#ffd23f')},
 planta(){trazo([[0,20],[-4,-20],[0,-60]],8,'#2f7d3b');for(const[x,y,a]of[[-26,-34,.5],[26,-44,-.5],[0,-74,1.57]]){c.save();c.translate(x,y);c.rotate(a);papel(via('M-30 0Q0-24 30 0Q0 24-30 0'),'#58b368',3,4);c.restore()}papel(via('M-44 10L44 10L32 66L-32 66Z'),'#c65a2e');c.fillStyle='#e07a48';c.fillRect(-50,2,100,18)},
 toper(){papel(via('M-76-30L76-30L62 46Q60 54 50 54L-50 54Q-60 54-62 46Z'),'#9ddbe0');c.fillStyle='#d6f4f3';c.fillRect(-82,-40,164,16);c.fillStyle='#f2a03d';c.fill(via('M-66 10L66 10L60 46Q58 52 50 52L-50 52Q-58 52-60 46Z'))},
 chancla(){c.save();c.rotate(-.35);papel(via('M-30 80Q-44 20-38-40Q-34-88 2-88Q40-86 40-36Q40 20 28 80Q0 100-30 80'),'#1f8a9c');c.fillStyle='#69c7cf';c.fill(via('M-20 72Q-32 20-27-38Q-24-76 2-76Q29-74 29-34Q29 20 19 72Q0 86-20 72'));trazo([[2,-56],[-10,-20],[-36,4]],12,'#ffd23f');trazo([[2,-56],[14,-20],[38,4]],12,'#ffd23f');c.restore()},
 tamal(){papel(via('M-34 60Q-52 0-30-56L-46-86L0-66L46-86L30-56Q52 0 34 60Q0 78-34 60'),'#e9d08a');for(const x of[-18,0,18])trazo([[x*.8,-54],[x*1.4,0],[x,58]],3,'#bf9d4d');trazo([[-32,-52],[32,-52]],9,'#a5793a')},
 cobija(){papel(caja(-82,-60,164,120,10),'#8a3b1c');c.fillStyle='#e58a2b';c.fill(caja(-68,-47,136,94,6));c.fill(circ(0,0,38));for(const x of[-34,34]){c.fillStyle='#e58a2b';c.fill(circ(x,-34,14))}c.fillStyle='#fff1d6';c.fill(circ(0,16,18));c.fillStyle='#24131a';for(const x of[-16,16])c.fill(circ(x,-6,5));c.fill(circ(0,8,6));for(const s of[-1,1])for(const y of[-22,-4,14])trazo([[s*62,y],[s*44,y+4]],6,'#24131a')},
 jabon(){papel(via('M-74-30Q-74-46-56-46L56-46Q74-46 74-30L74 30Q74 48 56 48L-56 48Q-74 48-74 30Z'),'#7fd0c4');c.fillStyle='#b6ece3';c.fill(via('M-62-28Q-62-36-52-36L52-36Q62-36 62-28L62 14Q62 24 52 24L-52 24Q-62 24-62 14Z'));letra('JABÓN',0,8,34,'#3a8f86');papel(via('M0-46Q-44-84-48-56Q-46-36 0-46Q46-36 48-56Q44-84 0-46'),'#d81e6a',3,4);for(const[x,y,r]of[[66,-62,13],[86,-40,8],[-78,-58,10]]){c.fillStyle='rgba(255,255,255,.85)';c.fill(circ(x,y,r))}},
 culpable(){papel(circ(0,0,64),'#cf2233');c.lineWidth=6;c.strokeStyle='#fff1d6';c.stroke(circ(0,0,50));trazo([[-24,-24],[24,24]],15,'#fff1d6');trazo([[24,-24],[-24,24]],15,'#fff1d6')},
 inocente(){papel(circ(0,0,64),'#12866b');c.lineWidth=6;c.strokeStyle='#fff1d6';c.stroke(circ(0,0,50));trazo([[-27,2],[-7,24]],15,'#fff1d6');trazo([[-7,24],[29,-20]],15,'#fff1d6')},
 sol(){for(let i=0;i<12;i++){c.save();c.rotate(i*TAU/12);papel(via(i%2?'M-9-50L0-76L9-50Z':'M-13-50L0-90L13-50Z'),'#f28c28',3,4);c.restore()}papel(circ(0,0,50),'#ffc93c',4,6);c.fillStyle='#ffe08a';c.fill(circ(-14,-14,20));c.fillStyle='#8a4a10';for(const x of[-17,17])c.fill(circ(x,-4,6));trazo([[-18,14],[0,30],[18,14]],6,'#8a4a10')},
 luna(){papel(via('M22-80Q-66-62-62 8Q-56 78 24 80Q-14 52-14 0Q-14-52 22-80Z'),'#ffe08a');c.fillStyle='#fff1c4';c.fill(via('M4-66Q-50-46-50 6Q-46 26-40 34Q-44-34 4-66Z'));for(const[x,y,q]of[[40,-34,15],[58,22,10],[26,40,8]])papel(astro(x,y,q),'#ffc93c',2,3)},
 estrella(){papel(astro(0,4,84,5,.46),'#ffc93c');c.fillStyle='#ffe59a';c.fill(astro(-6,0,46,5,.46))},
 corazon(){c.save();c.scale(2.1,2.1);papel(CORAZON,'#e0355c',3,4);c.fillStyle='#ff8fa8';c.fill(via('M-27-12Q-26-24-14-24Q-22-16-22-6Z'));c.restore()},
 rayo(){papel(via('M14-86L-50 12L-8 12L-20 86L52-20L8-20L32-86Z'),'#ffc93c');c.fillStyle='#ffe59a';c.fill(via('M10-74L-34 0L-14 0L20-74Z'))},
 nube(){papel(via('M-62 34Q-92 30-86 2Q-80-22-54-20Q-44-58-6-54Q28-52 36-22Q70-26 78 4Q82 32 54 34Z'),'#dfe9f2');c.fillStyle='#fff';c.fill(via('M-58 4Q-50-16-36-12Q-30-42-4-40Q14-38 20-26Q-10-32-20-6Q-40-8-58 4Z'));for(const x of[-40,-4,32])trazo([[x,50],[x-10,76]],9,'#4aa3d8')},
 llave(){c.lineWidth=17;c.strokeStyle='#e0a100';c.beginPath();c.arc(-34,0,30,0,TAU);c.stroke();trazo([[-4,0],[78,0]],17,'#e0a100');trazo([[50,4],[50,28]],14,'#e0a100');trazo([[74,4],[74,34]],14,'#e0a100');c.lineWidth=5;c.strokeStyle='#ffe08a';c.beginPath();c.arc(-34,0,33,3.4,5.2);c.stroke()},
 trebol(){trazo([[4,16],[14,54],[34,80]],11,'#1f7a45');for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4+.78);papel(via('M0 0Q-46-26-34-58Q-20-76 0-54Q20-76 34-58Q46-26 0 0'),i%2?'#2fae63':'#279a56',3,4);c.restore()}},
 maleta(){c.lineWidth=11;c.strokeStyle='#5b3418';c.stroke(caja(-26,-72,52,40,10));papel(caja(-78,-46,156,108,14),'#c8662f');c.fillStyle='#a84f20';c.fillRect(-78,-2,156,14);for(const x of[-50,38]){c.fillStyle='#ffc93c';c.fill(caja(x,-46,14,108,3))}papel(circ(4,30,17),'#2aa3b7',2,3)},
 corona(){papel(via('M-76 46L-84-38L-42-4L0-66L42-4L84-38L76 46Z'),'#ffc93c');c.fillStyle='#e0a100';c.fill(caja(-78,38,156,24,6));for(const[x,y,k]of[[-84,-42,'#e0355c'],[0,-70,'#2aa3b7'],[84,-42,'#e0355c']])papel(circ(x,y,12),k,2,3);for(const x of[-40,0,40]){c.fillStyle='#fff1d6';c.fill(circ(x,50,7))}},
 reloj(){for(const x of[-40,40])papel(circ(x,-58,20),'#e0a100',3,4);papel(circ(0,4,70),'#cf4a2e');c.fillStyle='#fff7e8';c.fill(circ(0,4,54));trazo([[0,4],[0,-32]],9,'#2a1420');trazo([[0,4],[24,18]],9,'#2a1420');for(let i=0;i<12;i++){const a=i*TAU/12;c.fillStyle='#b9a58c';c.fill(circ(45*Math.cos(a),4+45*Math.sin(a),3.4))}},
 escoba(){c.save();c.rotate(.5);trazo([[0,-92],[0,20]],12,'#a5713a');papel(via('M-20 14L20 14L44 84Q0 98-44 84Z'),'#ffc93c');for(const x of[-22,-8,8,22])trazo([[x*.6,30],[x*1.5,82]],4,'#c98a1c');trazo([[-22,26],[22,26]],9,'#d81e6a');c.restore()},
 bolillo(){papel(via('M-92 4Q-70-46 0-46Q70-46 92 4Q70 44 0 44Q-70 44-92 4'),'#d9964a');c.fillStyle='#edb869';c.fill(via('M-80 0Q-56-36 0-36Q56-36 80 0Q50-14 0-14Q-50-14-80 0'));for(const x of[-34,0,34])trazo([[x-14,-22],[x,-6],[x+16,-26]],6,'#a8652a')},
 balon(){papel(via('M-64 4Q-66-58 0-60Q66-58 64 4Q68 40 34 46L-36 46Q-68 40-64 4'),'#fffdf6');c.fillStyle='#24303f';c.fill(via('M0-28L24-10L15 18L-15 18L-24-10Z'));for(const[a,b,d,e]of[[0,-28,0,-58],[24,-10,58,-22],[15,18,32,44],[-15,18,-32,44],[-24,-10,-58,-22]])trazo([[a,b],[d,e]],5,'#24303f')},
 foco(){papel(via('M-26 34Q-28 14-44-6Q-62-34-40-62Q0-98 40-62Q62-34 44-6Q28 14 26 34Z'),'#ffe27a');c.fillStyle='#fff6cf';c.fill(via('M-28-22Q-36-46-10-62Q-24-40-14-18Z'));trazo([[-12,30],[-14,-8],[0,-20]],4,'#c98a1c');trazo([[12,30],[14,-8],[0,-20]],4,'#c98a1c');for(const y of[42,56])trazo([[-20,y],[20,y]],12,'#8a94a3');trazo([[-8,70],[8,70]],10,'#24303f')},
 taza(){c.lineWidth=14;c.strokeStyle='#1f8a9c';c.beginPath();c.arc(52,4,26,-1.3,1.3);c.stroke();papel(via('M-54-44L-20-44L-12-32L-2-44L54-44L46 44Q44 56 32 56L-32 56Q-44 56-46 44Z'),'#2aa3b7');c.fillStyle='#fff1d6';c.fill(via('M-50 2L50 2L48 22L-48 22Z'));for(const x of[-18,14])trazo([[x,-60],[x+12,-76],[x,-94]],6,'rgba(255,255,255,.75)')},
 trompo(){papel(via('M-58-34Q0-58 58-34Q52 18 0 66Q-52 18-58-34'),'#e8512f');c.fillStyle='#ffc93c';c.fill(via('M-57-22Q0-44 57-22L52-4Q0-26-52-4Z'));c.fillStyle='#0fa389';c.fill(via('M-46 10Q0-10 46 10L36 26Q0 8-36 26Z'));trazo([[0,-48],[0,-74]],14,'#a5713a');trazo([[0,62],[0,80]],7,'#8a94a3')},
 calcetin(){for(const[x,a]of[[-26,.12],[26,-.08]]){c.save();c.translate(x,0);c.rotate(a);papel(via('M-24-74L24-74L24 10Q28 30 50 38Q62 62 36 68L-4 68Q-26 60-24 30Z'),'#d81e6a',5,7);c.fillStyle='#fff1d6';c.fillRect(-24,-74,48,20);c.fillRect(-24,-34,48,12);c.fillRect(-24,-8,48,12);c.restore()}}};
// ---- El personaje y su lugar: vienen de mi-personaje.txt ----
let P=null,J={juego:'peticion',verbos:['quiere','dice'],letrero:['',''],cuenta:'',final:'',rompe:'la sorpresa'},MARCA={};
const claro=k=>{const h=k.length<5?[...k.slice(1)].map(x=>x+x).join(''):k.slice(1),n=parseInt(h,16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)>150};
const tinta=k=>claro(k)?'#2a1420':'#fff1d6';
const AMB=Array.from({length:60},()=>({x:az(0,W),y:az(0,1100),r:az(1.4,3.6),f:az(0,6),v:az(.5,1.3)}));
function ambiente(){const a=P.ambiente;for(const e of AMB){const b=.45+.4*Math.sin(T*e.v*1.6+e.f);
 if(/NIEVE/.test(a)){const y=(e.y*1.6+T*60*e.v)%1900,x=e.x+Math.sin(T*e.v+e.f)*26;c.globalAlpha=.75;c.fillStyle='#fff';c.fill(circ(x,y,e.r*1.7))}
 else if(/BURBU/.test(a)){const y=1900-(e.y*1.7+T*70*e.v)%1950,x=e.x+Math.sin(T*e.v+e.f)*30;c.globalAlpha=.5;c.strokeStyle='#fff';c.lineWidth=3;c.stroke(circ(x,y,e.r*5))}
 else if(/HOJAS|CHISPAS/.test(a)){const s=/CHISPAS/.test(a),y=s?1500-(e.y*1.4+T*90*e.v)%1500:(e.y*1.6+T*55*e.v)%1900,x=e.x+Math.sin(T*e.v+e.f)*50;c.save();c.globalAlpha=s?b:.85;c.translate(x,y);c.rotate(T*e.v+e.f);c.fillStyle=s?'#ffd23f':['#e2a12e','#c9492f','#7d9b3a'][Math.floor(e.f)%3];c.beginPath();c.ellipse(0,0,e.r*(s?1.3:4),e.r*(s?1.3:2),0,0,TAU);c.fill();c.restore()}
 else if(!/NINGUN/.test(a)&&e.y<720){c.globalAlpha=b;c.fillStyle='#fff8e0';c.fill(circ(e.x,e.y,e.r))}}c.globalAlpha=1}
const PAPEL=via('M-54 0H54V104Q41 128 27 104Q14 128 0 104Q-14 128-27 104Q-41 128-54 104ZM-14 36A14 14 0 1 0 14 36A14 14 0 1 0-14 36ZM-34 76L-24 64L-14 76L-24 88ZM14 76L24 64L34 76L24 88Z'),PICO=via('M-50 0H50L0 100Z');
function adorno(){const a=P.adorno,q=P.col;if(/PAPEL|BANDER/.test(a)){const k=[q.TOLDO_1,q.BARRA,q.MOSTRADOR,q.LETRERO_TEXTO],h=x=>120+240*x/W*(1-x/W);for(let i=0;i<9;i++){const x=i*122;c.save();c.translate(x+58,h(x+55));c.transform(1,0,Math.sin(T*1.4+i*.8)*.13,1,0,0);c.fillStyle=k[i%4];/PAPEL/.test(a)?c.fill(PAPEL,'evenodd'):c.fill(PICO);c.restore()}c.strokeStyle='#fff1d6';c.lineWidth=3;c.beginPath();for(let x=0;x<=W;x+=60)c.lineTo(x,h(x));c.stroke()}
 if(/LUCES/.test(a))for(let i=0;i<16;i++){const x=i*72,y=130+260*x/W*(1-x/W),on=destello?Math.floor(T*9+i)%2:Math.sin(T*2.4+i*1.9)>-.3;c.fillStyle=on?['#ffd23f','#ff7a59','#7fe3c4'][i%3]:'#3d3550';if(on){c.globalAlpha=.25;c.fill(circ(x,y,30));c.globalAlpha=1}c.fill(circ(x,y,13))}}
// ---- Personas ----
// Sol dorado que gira detrás de quien mandó un regalo
const soles={},RAYOS=(a,b,n)=>soles[a+'-'+b]??=(()=>{const q=new Path2D;for(let i=0;i<n;i++){const l=i%2?a:b,g=i*TAU/n;q.lineTo(l*Math.cos(g),l*Math.sin(g))}q.closePath();return q})();
const LUGAR=[[385,1345,1],[250,1285,.88],[132,1236,.78],[34,1196,.7],[-46,1164,.63]];
const fila=[],sueltos=[];
let nr=0;function nueva(nombre,pide,foto,id){return{nombre,id:id??nombre,quiere:true,pide,foto,ropa:ROPA[nr++%7],x:-140,y:1150,e:.6,paso:az(0,6),salto:0,anda:0,vip:0,premio:null,brazo:0,palo:0,t0:az(0,9)}}
function dibujaPersona(p){const{x,y,e}=p,b=Math.abs(Math.sin(p.paso))*10*p.anda,br=Math.sin(T*2+p.t0)*3;c.save();c.translate(x,y);c.scale(e,e);
 c.fillStyle='rgba(40,8,30,.35)';c.beginPath();c.ellipse(8,4,66,15,0,0,TAU);c.fill();c.translate(0,-p.salto-b);
 const z=Math.sin(p.paso)*26*p.anda;trazo([[-20,-80],[-20+z,-14]],26,'#22364f');trazo([[20,-80],[20-z,-14]],26,'#22364f');trazo([[-20+z,-8],[-4+z,-8]],20,'#2a1420');trazo([[20-z,-8],[36-z,-8]],20,'#2a1420');
 const arr=p.brazo*96;trazo([[-46,-170],[-72,-130-arr*.4],[-66-p.brazo*14,-104-arr*1.6]],24,p.ropa);
 papel(via('M-46-190Q0-212 46-190L58-74Q0-58-58-74Z'),p.ropa);c.fillStyle='#fff1d6';c.fill(via('M-53-128Q0-114 53-128L55-108Q0-94-55-108Z'));
 trazo([[46,-170],[74,-130-arr*.4],[70+p.brazo*14,-104-arr*1.6]],24,p.ropa);
 if(p.palo){c.save();c.translate(74,-160);c.rotate(p.ang||0);trazo([[0,0],[0,-190]],14,'#ffd23f');trazo([[0,-60],[0,-84]],14,'#d81e6a');trazo([[0,-120],[0,-144]],14,'#0fa389');c.restore()}
 c.save();c.translate(0,-262+br);c.rotate(Math.sin(T*1.6+p.t0)*.04+z*.002);
 if(p.vip){c.save();c.rotate(T*.6);c.fillStyle='#ffc93c';c.fill(RAYOS(84,102,24));c.restore()}
 papel(circ(0,0,80),'#fff',6,8);c.save();c.clip(circ(0,0,72));c.drawImage(p.foto,-72,-72,144,144);c.restore();c.restore();
 // lo que se lleva puesto quien ya pasó
 if(p.premio){c.save();c.translate(0,-395+Math.sin(T*3)*6);c.scale(p.pe,p.pe);if(p.vip){c.save();c.rotate(T*.8);c.globalAlpha=.9;c.fillStyle='#ffc93c';c.fill(RAYOS(96,122,20));c.restore()}if(J.juego==='adivino'){papel(caja(-62,-88,124,176,12),p.vip?'#ffe59a':'#fff7e8',5,7);c.scale(.6,.6)}DIB[p.premio]();c.restore()}
 c.font='700 30px '+TXT;const n=p.nombre,w=c.measureText(n).width+32;c.fillStyle=p.vip?'#ffc93c':'#fff1d6';c.fill(caja(-w/2,-188,w,44,8));letra(n,0,-156,30,'#2a1420');
 c.restore()}
function moverFila(dt){fila.forEach((p,i)=>{if(p.libre)return;const[lx,ly,le]=LUGAR[Math.min(i,4)],dx=lx-p.x,dy=ly-p.y,d=Math.hypot(dx,dy),v=Math.min(d,230*dt);p.anda+=((d>4?1:0)-p.anda)*.2;if(d>1){p.x+=dx/d*v;p.y+=dy/d*v}p.e+=(le-p.e)*Math.min(1,dt*3);if(p.anda>.05)p.paso+=dt*10});for(const p of sueltos)if(p.anda>.05)p.paso+=dt*10}
async function camina(p,x,y,e,s){p.anda=1;await mueve(p,{x,y,e},s,t=>t);p.anda=0}
async function brinca(p,n=2){for(let i=0;i<n;i++){await mueve(p,{salto:62},.18,t=>1-(1-t)**2);await mueve(p,{salto:0},.18,t=>t*t)}}
// ---- El personaje ----
const M=Object.assign(PERSONAJE.estado(),{caja:null,ce:1,mazo:0,ang:0});
function mazo(){if(M.mazo<.02)return;c.save();c.translate(M.mx,M.my-8);c.rotate(M.ang);c.scale(M.mazo,M.mazo);c.save();c.translate(7,9);trazo([[0,26],[0,-96]],20,S);c.restore();trazo([[0,26],[0,-96]],20,'#a5713a');papel(caja(-66,-160,132,72,12),'#7a3b1e',7,9);c.fillStyle='#ffc93c';c.fillRect(-48,-160,13,72);c.fillRect(35,-160,13,72);c.restore()}
function regalo(x,y,e,k){c.save();c.translate(x,y);c.scale(e,e);papel(caja(-54,-50,108,100,8),k[0],6,9);c.fillStyle=k[1];c.fillRect(-10,-50,20,100);papel(caja(-62,-68,124,30,6),k[0],0,6);c.fillStyle=k[1];c.fillRect(-10,-68,20,30);trazo([[0,-70],[-44,-112],[-6,-72]],12,k[1]);trazo([[0,-70],[44,-112],[6,-72]],12,k[1]);c.restore()}
// ---- Puesto ----
const MUEBLE=()=>MUEBLES[J.juego];
let cuenta=0,gustan=0,nota='',notaT=0,dicho='',avance=0,dt0=0,destello=0;
function puestoFrente(){
 MUEBLE().frente(c,P.col,T);if(J.aviso_ia)letra(J.aviso_ia,745,1351,20,'#fff',TXT,'center',500);
 const k=tinta(P.col.MOSTRADOR),k2=claro(P.col.MOSTRADOR)?'#a3141f':'#ffc93c';
 // letrero del mostrador: invita o muestra lo que dice el personaje
 if(dicho){papel(caja(510,1138,476,186,10),'#fff1d6',0,0);const n=Math.ceil(dicho.length*avance);let z=33,r=renglones(dicho,436,z);while(r.length*z*1.24>172&&z>22)r=renglones(dicho,436,--z);let v=0;r.forEach((l,i)=>{const q=l.slice(0,Math.max(0,n-v));v+=l.length+1;letra(q,530,1150+z+i*z*1.24,z,'#2a1420',TXT,'left')})}
 else if(cerrado){letra('¡Gracias por venir!',745,1212,50,k2,ROT);letra('Hasta la próxima',745,1272,40,k)}
 else if(J.juego==='juez'&&MARCA.culpable+MARCA.inocente>1&&Math.floor(T/7)%2)[['Culpables',MARCA.culpable,620,'#cf2233'],['Inocentes',MARCA.inocente,870,'#12866b']].forEach(([t,n,x,q])=>{c.fillStyle='#fff7e8';c.fill(caja(x-112,1144,224,172,12));letra(mil(n),x,1244,82,q,ROT);letra(t,x,1294,32,'#2a1420')})
 else{let z=54;c.font=`400 ${z}px ${ROT}`;letra(J.letrero[0],745,1200,40,k);letra(J.letrero[1],745,1256,z,k2,ROT);letra(cuenta>1?J.cuenta.replace('{c}',mil(cuenta)):'Formarse es gratis',745,1306,28,k,TXT,'center',500)}
 if(T-notaT<5&&nota)letra(nota,745,1111,28,tinta(P.col.BARRA))}
// ---- Cinta de letras y meta de me gusta ----
const G={v:0,meta:0,paso:0,late:0},CINTA={m:[],i:0,x:0,k:0},LUZ=['#ffc93c','#7fe3c4','#ff9dbd','#fff1d6','#ff9a5c'];
const mil=n=>Math.round(n).toLocaleString('es-MX');
function cinta(dt){if(!CINTA.m.length&&!G.meta)return;const X=104,A=872,Y=1384,alto=G.meta?122:74;
 for(const x of[X+70,X+A-90]){c.fillStyle='rgba(30,12,30,.7)';c.fillRect(x,Y+alto-6,20,34)}
 papel(caja(X,Y,A,alto,14),P.col.POSTES,6,12);c.fillStyle='#1a1430';c.fill(caja(X+10,Y+10,A-20,54,8));
 if(CINTA.m.length){const t=CINTA.m[CINTA.i%CINTA.m.length].replace('{faltan}',mil(Math.max(0,G.meta-gustan))).replace('{meta}',mil(G.meta));
  c.save();c.clip(caja(X+10,Y+10,A-20,54,8));letra(t,X+A-CINTA.x,Y+49,35,LUZ[CINTA.k%5],TXT,'left');const w=c.measureText(t).width;c.restore();
  CINTA.x+=150*dt;if(CINTA.x>A+w+60){CINTA.x=0;CINTA.i++;CINTA.k++}}
 if(G.meta){const ini=G.meta-G.paso,q=lim((gustan-ini)/G.paso,0,1);G.v+=(q-G.v)*Math.min(1,dt*4);G.late=Math.max(0,G.late-dt*3);
  const bx=X+76,by=Y+76,bw=A-330;c.fillStyle='#1a1430';c.fill(caja(bx,by,bw,32,16));if(G.v>.005){c.save();c.clip(caja(bx,by,bw,32,16));c.fillStyle='#d81e6a';c.fill(caja(bx,by,Math.max(32,bw*G.v),32,16));c.fillStyle='rgba(255,255,255,.4)';c.fillRect(bx,by+5,bw*G.v-10,6);c.restore()}
  c.save();c.translate(X+44,by+17);c.scale(.62+G.late*.16,.62+G.late*.16);c.fillStyle='#ff5a7d';c.fill(CORAZON);c.restore();
  letra(`${mil(gustan)} / ${mil(G.meta)}`,X+A-22,by+27,30,tinta(P.col.POSTES),TXT,'right')}}
const FOTO_GRACIAS=lienzo(320,320,g=>{g.fillStyle='#d81e6a';g.fillRect(0,0,320,320);g.translate(160,168);g.scale(3.1,3.1);g.fillStyle='#fff1d6';g.fill(CORAZON)});
function letrero(){const q=P.col;c.save();c.translate(540,300);c.rotate(-.018);papel(caja(-404,-56,808,112,12),q.LETRERO_FONDO,10,12);c.lineWidth=5;c.strokeStyle=q.TOLDO_1;c.stroke(caja(-392,-44,784,88,8));let z=68;c.font=`400 ${z}px ${ROT}`;z=Math.min(z,z*740/c.measureText(P.letrero).width);letra(P.letrero,0,z*.34,z,q.LETRERO_TEXTO,ROT);c.restore()}
// ---- Carta de quien está pasando ----
const K={v:0,p:null,tit:'',txt:'',ok:0};
function carta(){if(K.v<.01||!K.p)return;c.save();c.translate(286,770);c.rotate(-.04+(1-K.v)*.3);c.scale(K.v,K.v);papel(caja(-216,-122,432,250,8),'#fff7e8',10,14);c.fillStyle='#bfe0e6';for(let y=-34;y<110;y+=44)c.fillRect(-196,y,392,3);c.fillStyle='#e8627a';c.fillRect(-166,-122,3,250);
 letra(K.tit,-150,-66,34,'#cf2233',TXT,'left');renglones(K.txt,340,38).slice(0,3).forEach((l,i)=>letra(l,-150,-4+i*46,38,'#2a1420',TXT,'left'));
 if(K.p.vip&&!K.p.fiesta){c.save();c.translate(150,-112);c.rotate(.16);papel(caja(-74,-26,148,52,6),'#ffc93c',4,6);letra('Va primero',0,9,24,'#2a1420');c.restore()}c.restore()}
// ---- Lo que se rompe y el confeti ----
const N={y:560,a:0,v:0,e:.62,viva:1,golpe:0};const dulces=[];
function pinata(dt){N.v+=(-N.a*18-N.v*.7)*dt;N.a+=N.v*dt;c.save();c.translate(262,150);c.rotate(N.a+Math.sin(T*1.1)*.03);trazo([[0,0],[0,N.y-150]],5,'#fff1d6');c.translate(0,N.y-150);c.scale(N.e*N.viva,N.e*N.viva);if(N.viva>.01){
 if(P.capas.SORPRESA){c.save();const m=c.getTransform();c.shadowColor=S;c.shadowOffsetX=12*m.a;c.shadowOffsetY=16*m.a;c.drawImage(P.capas.SORPRESA,-240,-220,480,480);c.restore()}else regalo(0,20,2.6,[P.col.TOLDO_1,P.col.TOLDO_2]);
 for(const[n,a,b]of[[0,[[-70,-60],[-14,-14],[-44,60]],0],[1,[[78,-54],[18,14],[64,76]],0]])if(N.golpe>n){trazo(a,15,'#fff1d6');trazo(a,8,'#3a1020')}}c.restore()}
const ORO=['#ffc93c','#ffe59a','#e0a100','#fff1d6'];
function lluvia(x,y,n,f=1,ks){if(!P)return;ks??=[P.col.TOLDO_1,P.col.BARRA,'#ffb000','#e8512f','#fff1d6','#0fa389'];for(let i=0;i<n;i++){const a=az(-Math.PI,0);dulces.push({x,y,vx:Math.cos(a)*az(120,760)*f,vy:Math.sin(a)*az(200,1100)*f,a:az(0,6),va:az(-9,9),k:uno(ks),r:az(12,20),piso:az(1330,1640),t:az(4,7),d:Math.random()<.55})}}
function espuma(x,y){for(let i=0;i<16;i++)dulces.push({x,y,vx:az(-190,190),vy:az(-420,-60),a:0,va:az(-3,3),k:uno(['#fff','#d8f5f0','#b6ece3']),r:az(8,15),piso:az(1330,1420),t:az(1.2,2.4),h:1})}
function dibujaDulces(dt){for(let i=dulces.length;i--;){const d=dulces[i];d.t-=dt;if(d.t<0){dulces.splice(i,1);continue}d.vy+=1500*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=d.va*dt;if(d.y>d.piso){d.y=d.piso;d.vy*=-.36;d.vx*=.6;d.va*=.5;if(Math.abs(d.vy)<60){d.vy=0;d.va=0}}c.save();c.globalAlpha=Math.min(1,d.t);c.translate(d.x,d.y);c.rotate(d.a);if(d.h){c.fillStyle=d.k;c.fill(circ(0,0,d.r*.7))}else if(d.d){c.fillStyle=d.k;c.fill(via(`M${-d.r} 0L${-d.r*2} ${-d.r*.7}V${d.r*.7}ZM${d.r} 0L${d.r*2} ${-d.r*.7}V${d.r*.7}Z`));c.fill(circ(0,0,d.r));c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-d.r*.3,-d.r*.8,d.r*.5,d.r*1.6)}else{c.fillStyle=d.k;c.fillRect(-9,-14,18,28)}c.restore()}}
// ---- El momento de cada juego: sello del juez y carta del adivino ----
const Z={v:0,p:null,sello:0,que:'',giro:0,tit:'',si:''};let tiembla=0;
const TONO={culpable:'#cf2233',inocente:'#12866b','sí':'#12866b',no:'#cf2233','quizá':'#c77a00'};
function cabe(t,px,ancho,f=ROT){c.font=`${f===ROT?400:700} ${px}px ${f}`;return Math.min(px,px*ancho/c.measureText(t).width)}
function escena(){if(Z.v<.01||!Z.p)return;const oro=Z.p.vip;c.save();c.translate(286,800);c.scale(Z.v,Z.v);
 if(oro){c.save();c.rotate(T*.4);papel(RAYOS(J.juego==='juez'?186:238,J.juego==='juez'?226:292,30),'#ffc93c',8,10);c.restore()}
 if(J.juego==='juez'){if(!oro)papel(circ(0,0,180),P.col.TOLDO_1,8,12);c.fillStyle='#fff';c.fill(circ(0,0,164));c.save();c.clip(circ(0,0,152));c.drawImage(Z.p.foto,-152,-152,304,304);c.restore();
  const z=cabe(Z.p.nombre,38,300,TXT),w=(c.measureText(Z.p.nombre).width)*z/38+44;papel(caja(-w/2,168,w,58,10),oro?'#ffe59a':'#fff7e8',4,6);letra(Z.p.nombre,0,168+29+z*.35,z,'#2a1420');
  if(Z.sello>.01){const k=TONO[Z.que];c.save();c.translate(0,86);c.rotate(-.16);c.scale(Z.sello,Z.sello);c.globalAlpha=lim(2.4-Z.sello,0,1);papel(caja(-226,-64,452,128,14),oro?'#ffc93c':'#fff7e8',6,9);c.lineWidth=9;c.strokeStyle=k;c.stroke(caja(-212,-50,424,100,8));const t=Z.que.toUpperCase();letra(t,0,24,cabe(t,68,388),k,ROT);c.restore()}}
 else{c.rotate(-.035);const g=Math.cos(Z.giro*Math.PI);c.scale(Math.max(.02,Math.abs(g)),1);
  if(Z.giro<.5){papel(caja(-160,-226,320,452,20),oro?'#ffc93c':P.col.TOLDO_1,9,13);c.lineWidth=5;c.strokeStyle=oro?'#7a4b00':P.col.TOLDO_2;c.stroke(caja(-144,-210,288,420,12));c.fillStyle=oro?'#7a4b00':P.col.TOLDO_2;c.fill(astro(0,0,96,8,.5));c.fillStyle=oro?'#ffc93c':P.col.TOLDO_1;c.fill(circ(0,0,30));c.fillStyle=oro?'#7a4b00':P.col.TOLDO_2;for(const x of[-1,1])for(const y of[-1,1])c.fill(astro(x*104,y*168,24));c.fill(astro(0,-150,18));c.fill(astro(0,150,18))}
  else{papel(caja(-160,-226,320,452,20),oro?'#e0a100':'#fff7e8',9,13);if(oro){c.fillStyle='#fff6dc';c.fill(caja(-138,-204,276,408,12))}c.lineWidth=7;c.strokeStyle=TONO[Z.si]||P.col.TOLDO_1;c.stroke(caja(-144,-210,288,420,12));const y0=Z.si?-84:-62;c.save();c.translate(0,y0);c.scale(1.24,1.24);DIB[Z.que]?.();c.restore();
   let y=Z.si?64:98,l=renglones(Z.tit,262,34);if(l.length>2)l=renglones(Z.tit,262,28);l.slice(0,3).forEach((t,i)=>letra(t,0,y+i*37,l.length>2?28:34,'#2a1420'));
   if(Z.si){papel(caja(-104,140,208,66,10),TONO[Z.si],3,5);letra(Z.si.toUpperCase(),0,190,50,'#fff',ROT)}}}
 c.restore()}
const E={v:0,p:null};
function estrella(){if(E.v<.01)return;c.save();c.translate(330,800);c.scale(E.v,E.v);c.save();c.rotate(T*.4);const q=new Path2D;for(let i=0;i<28;i++){const r=i%2?186:228,a=i*TAU/28;q.lineTo(r*Math.cos(a),r*Math.sin(a))}papel(q,'#ffc93c',8,10);c.restore();c.fillStyle='#fff';c.fill(circ(0,0,164));c.save();c.clip(circ(0,0,152));c.drawImage(E.p.foto,-152,-152,304,304);c.restore();const t=E.t;c.font='400 56px '+ROT;const px=Math.min(56,56*400/c.measureText(t).width);c.font=`400 ${px}px `+ROT;const w=c.measureText(t).width+60;papel(caja(-w/2,130,w,80,10),'#cf2233',6,8);letra(t,0,170+px*.33,px,'#fff1d6',ROT);c.restore()}
// ---- Guion ----
// Con audio, la boca sigue el volumen y el texto sigue la voz. Sin audio, van a un ritmo fijo.
let ctx,ana,muestra;const voz=new Audio();
function prepararSonido(){if(ctx)return;ctx=new AudioContext();const f=ctx.createMediaElementSource(voz);ana=ctx.createAnalyser();ana.fftSize=1024;muestra=new Float32Array(1024);f.connect(ana);ana.connect(ctx.destination)}
let calla=false;
async function habla(t,audio){dicho=t;dt0=T;avance=0;calla=false;let suena=false;
 if(audio){try{prepararSonido();if(ctx.state==='suspended')await Promise.race([ctx.resume(),new Promise(r=>setTimeout(r,400))]);if(ctx.state!=='running')throw 0;voz.src=audio;await voz.play();suena=true;musicaA(.3)}catch{manda({tipo:'bloqueado'})}}
 const tope=T+30;
 if(suena)while(!voz.ended&&!voz.paused&&!calla&&T<tope){ana.getFloatTimeDomainData(muestra);let q=0;for(const v of muestra)q+=v*v;q=Math.sqrt(q/1024);M.boca+=(lim(q*7,0,1)-M.boca)*.55;avance=voz.duration?lim(voz.currentTime/voz.duration*1.08,0,1):0;await espera(.02)}
 else{const dura=t.length/17;while(T<dt0+dura&&!calla){avance=(T-dt0)/dura;await mueve(M,{boca:az(.35,1)},.09);await mueve(M,{boca:az(0,.3)},.08)}}
 if(calla)voz.pause();avance=1;M.boca=0;musicaA(1)}
const quitar=(a,p)=>{const i=a.indexOf(p);if(i>=0)a.splice(i,1)};
const DESC={mx:560,my:1075},COLORES=[['#0fa389','#ffd23f'],['#7b4bb7','#ffd23f'],['#1f8a9c','#fff1d6'],['#e8512f','#fff1d6']];
const MOMENTO={
 async peticion(p,q,R){M.miraX=.4;M.miraY=1;await Promise.all([mueve(M,{bajo:50,mx:690,my:1150},.45),espera(.9*R())]);M.caja=q.regano?['#7fd0c4','#d81e6a']:p.vip?['#ffc93c','#cf2233']:uno(COLORES);M.ce=.2;if(p.vip)lluvia(530,960,22,.6,ORO);
  await Promise.all([mueve(M,{bajo:0,mx:560,my:1010},.5),mueve(M,{ce:p.vip?1.18:1},.4,rebote)]);M.miraX=-1;M.miraY=.6;await habla(q.frase,q.audio);await espera(.3);p.brazo=.5;await mueve(M,{mx:462,my:1090},.45);await espera(.25);
  q.regano?espuma(400,1010):lluvia(420,1000,p.vip?46:16,p.vip?.75:.5,p.vip?ORO:undefined);M.caja=null;mueve(M,DESC,.5)},
 async juez(p,q,R){await mueve(K,{v:0},.2);Object.assign(Z,{p,sello:0,que:q.premio});M.ang=.35;M.miraX=-.7;M.miraY=.4;await Promise.all([mueve(Z,{v:1},.4,rebote),mueve(M,{mazo:1,mx:610,my:960},.35)]);
  for(let i=0;i<2;i++){await mueve(M,{ang:.5,my:930},.2);await mueve(M,{ang:-1.25,my:1030},.09,t=>t*t);tiembla=.5;lluvia(486,1050,7,.35);await espera(.2)}
  Z.sello=2.4;await mueve(Z,{sello:1},.15,t=>t*t);tiembla=1;lluvia(286,840,p.vip?60:22,.6,p.vip?ORO:[TONO[q.premio],'#fff1d6',P.col.BARRA]);M.feliz=q.premio==='inocente'?1:.5;mueve(M,{...DESC,mazo:0,ang:0},.45);MARCA[q.premio]++;
  await espera(.35);await habla(q.frase,q.audio);await espera(.6*R());await mueve(Z,{v:0},.25)},
 async adivino(p,q,R){await mueve(K,{v:0},.2);Object.assign(Z,{p,giro:0,que:q.premio,tit:q.nombre,si:q.si});M.miraX=-.8;M.miraY=.1;mueve(M,{mx:500,my:940},.4);await mueve(Z,{v:1},.4,rebote);
  for(let i=0;i<2;i++){lluvia(az(180,390),az(640,900),6,.3,ORO);await mueve(M,{mx:530,my:900},.22);await mueve(M,{mx:490,my:950},.22)}
  await mueve(Z,{giro:1},.55);lluvia(286,800,p.vip?60:20,.6,p.vip?ORO:[TONO[q.si]||P.col.TOLDO_1,'#fff1d6','#ffc93c']);M.feliz=q.si==='no'?.4:1;mueve(M,DESC,.5);await habla(q.frase,q.audio);await espera(.7*R());await mueve(Z,{v:0},.25)}};
async function atiende(p){p.atendida=1;const h0=T;while(T<h0+12&&Math.hypot(p.x-LUGAR[0][0],p.y-LUGAR[0][1])>8)await espera(.1);
 M.miraX=-1;M.miraY=.7;K.p=p;K.tit=`${p.nombre} ${J.verbos[p.quiere?0:1]}`;K.txt=p.pide;const R=()=>fila.length>5?.45:fila.length>2?.75:1;   // con mucha gente, atiende más rápido
 await mueve(K,{v:1},.35,rebote);await espera(R()*(J.juego==='peticion'?1:1.3));
 for(const h=T+18;!p.resp&&T<h;){M.miraX=az(-.8,.9);M.miraY=az(-.6,1);await espera(.4)}
 const q=p.resp;if(!q||!DIB[q.premio]){await mueve(K,{v:0},.25)}   // sin respuesta: pasa el que sigue
 else{await MOMENTO[J.juego](p,q,R);p.premio=q.premio;p.pe=.1;cuenta++;
  if(J.juego==='adivino')K.txt='';else{K.tit=J.final;K.txt=q.nombre;mueve(K,{v:1},.25,rebote)}
  M.risa=1;M.feliz=1;await Promise.all([mueve(p,{pe:1,brazo:1},.4,rebote),brinca(p,q.regano?1:2)]);await espera((K.txt?1.3:.4)*R());M.risa=0;M.feliz=.4;p.brazo=.6}
 quitar(fila,p);quitar(fila,deId(p.id));manda({tipo:'atendido',id:p.id,premio:q?.premio});sueltos.push(p);mueve(K,{v:0},.25);dicho='';camina(p,1250,1500,1.12,3.6).then(()=>quitar(sueltos,p));await espera(.5*R())}
async function pinatazo(p){const G=p.fiesta;hechas.add(G.clave);quitar(fila,p);sueltos.push(p);p.vip=1;destello=1;K.p=p;K.tit=p.nombre;K.txt=G.cierre?`rompe ${J.rompe} de despedida`:`rompe ${J.rompe} para todos`;mueve(K,{v:1},.35,rebote);M.miraX=-1;M.miraY=0;
 await Promise.all([camina(p,300,1425,1.1,1.5),habla(G.frase1,G.audio1)]);await mueve(K,{v:0},.25);await mueve(N,{y:810,e:.95},.9,rebote);p.palo=1;p.ang=.7;
 for(let i=0;i<3;i++){await mueve(p,{ang:1.1},.35);await mueve(p,{ang:-1.15},.14,t=>t*t);N.v+=i%2?1.9:-2;N.golpe=i+1;tiembla=.6;lluvia(292,810,12,.5);M.boca=.8;await espera(.12);M.boca=0;if(i<2)await espera(.55)}
 N.viva=0;tiembla=1.4;lluvia(292,810,150);p.palo=0;E.t=G.cierre?'¡Gracias!':G.meta?mil(G.meta)+' ¡gracias!':p.nombre;E.p=G.meta||G.cierre?{foto:FOTO_GRACIAS}:p;M.risa=1;M.feliz=1;mueve(E,{v:1},.45,rebote);mueve(M,{mx:560,my:820,ox:985,oy:800},.35);const todos=[p,...fila];todos.forEach(q=>{q.brazo=1;brinca(q,8)});
 await habla(G.frase2,G.audio2);await espera(1.8);mueve(M,{mx:560,my:1075,ox:975,oy:1048},.5);await mueve(E,{v:0},.3);todos.forEach(q=>q.brazo=0);M.risa=0;M.feliz=.4;destello=0;dicho='';manda({tipo:'pinata_lista',clave:G.clave,id:p.id,meta:G.meta});
 camina(p,1250,1520,1.15,3).then(()=>quitar(sueltos,p));N.golpe=0;N.y=330;N.e=.62;N.viva=1;mueve(N,{y:560},1)}
const grandes=[],hechas=new Set;let solo=null;
// Orden: lo que escribe el creador, la despedida, regalos grandes, y la piñata de los me gusta solo después de atender a 4 personas
let seguidos=0,urgente=null,cierre=null,cerrado=false,pasaron=9;
function cualPinata(){let i=grandes.findIndex(p=>!p.fiesta.meta);if(i<0&&(pasaron>=4||!fila.length))i=grandes.length?0:-1;return i}
async function guion(){for(;;){const g=cualPinata();
 if(urgente){const x=urgente;urgente=null;M.miraX=0;M.miraY=.1;await habla(x.frase,x.audio);await espera(.8);dicho=''}
 else if(cierre){const p=cierre;cierre=null;grandes.length=0;for(const q of fila)q.atendida=1;await pinatazo(p);cerrado=true;for(const q of fila.splice(0)){sueltos.push(q);camina(q,1250,1500,1.1,az(4,7)).then(()=>quitar(sueltos,q))}}
 else if(cerrado){M.miraX=az(-.6,.6);M.miraY=.1;await mueve(M,{ox:985,oy:810},.4);for(let i=0;i<3;i++){await mueve(M,{ox:1015},.25);await mueve(M,{ox:955},.25)}await mueve(M,{ox:975,oy:1048},.4);await espera(3)}
 else if(g>=0){const p=grandes.splice(g,1)[0];if(p.fiesta.meta)pasaron=0;await pinatazo(p)}
 else if(fila.length){seguidos=fila[0].vip?seguidos+1:0;await atiende(fila[0]);pasaron++}else if(solo){const x=solo;solo=null;M.miraX=0;M.miraY=.1;await habla(x.frase,x.audio);await espera(1);dicho=''}else{M.miraX=az(-1,.6);M.miraY=az(-.3,.4);await espera(.8)}}}
// ---- Lo que llega de la ventana negra ----
const COLOR_LETRA=['#0fa389','#d81e6a','#7b4bb7','#e8512f','#1f8a9c'];
const inicial=n=>carita(uno(COLOR_LETRA),'',(n[0]||'?').toUpperCase(),'letra');
const deId=i=>fila.find(p=>p.id===i);
function cargaFoto(p,url){if(!url)return;const i=new Image;i.onload=()=>{const l=Math.min(i.width,i.height);p.foto=lienzo(320,320,g=>g.drawImage(i,(i.width-l)/2,(i.height-l)/2,l,l,0,0,320,320))};i.src=url}
// Quien manda un regalo pasa antes, pero después de dos regalos siempre pasa alguien que entró gratis
function reparte(){const cabeza=fila.filter(p=>p.atendida),v=fila.filter(p=>!p.atendida&&p.vip),g=fila.filter(p=>!p.atendida&&!p.vip);let s=seguidos;
 fila.length=0;fila.push(...cabeza);while(v.length||g.length){if(v.length&&(s<2||!g.length)){fila.push(v.shift());s++}else{fila.push(g.shift());s=0}}}
function adelanta(p){if(p.atendida)return;p.vip=1;if(!fila.includes(p))fila.push(p);reparte();lluvia(Math.max(60,p.x),p.y-260,14,.4)}
const RECIBE={
 config(d){cuenta=d.entregados;MARCA={culpable:0,inocente:0,...d.marcador};CINTA.m=d.cinta||[];J=d;window.panel?.(d);ponPersonaje(d);volumen=d.musica/100;musica.volume=volumen;if(volumen)musica.play().catch(()=>{})},
 llega(d){let p=deId(d.id);if(p){if(!p.atendida){p.pide=d.pide;p.quiere=d.quiere}return}p=nueva(d.nombre,d.pide,inicial(d.nombre),d.id);p.quiere=d.quiere;cargaFoto(p,d.foto);fila.push(p);if(d.vip)adelanta(p);else reparte()},
 foto(d){for(const p of[...fila,...sueltos])if(p.id===d.id)cargaFoto(p,d.foto)},
 adelanta(d){const p=deId(d.id);if(p)adelanta(p)},
 respuesta(d){const p=deId(d.id);if(p)p.resp=d},
 pinata(d){if(hechas.has(d.clave)||grandes.some(p=>p.fiesta.clave===d.clave))return;let p=d.meta?null:deId(d.id);if(!p||p.atendida){p=nueva(d.nombre,'',inicial(d.nombre),d.id+'*');p.x=-140;p.y=1400;p.e=1}else{quitar(fila,p);p.vip=1}cargaFoto(p,d.foto);p.fiesta=d;if(!sueltos.includes(p))sueltos.push(p);grandes.push(p)},
 gusta(d){if(d.total>gustan)G.late=1;gustan=d.total;G.meta=d.meta;G.paso=d.paso;if(d.dulces)for(const x of[150,420,700,960])lluvia(x,330,26,.5)},
 aviso(d){nota=d.texto;notaT=T},
 solo(d){solo=d},
 decir(d){urgente=d},
 cierre(d){const p=nueva(d.nombre,'',inicial(d.nombre),d.id);p.x=-140;p.y=1400;p.e=1;p.fiesta=d;sueltos.push(p);cierre=p},
 abrir(){cerrado=false},
 callar(){calla=true},
 recarga(){location.reload()},
 otra_pestana(){apagado=true;calla=true;voz.pause();musica.pause();enlace.close();const e=document.createElement('p');e.textContent='El juego se abrió en otra pestaña. Puedes cerrar esta.';e.style.cssText='position:fixed;inset:0;margin:0;display:grid;place-items:center;background:#17131f;color:#ffc93c;font:700 24px Rubik,sans-serif;text-align:center;padding:30px';document.body.append(e)}};
let apagado=false;
// Dibuja al personaje. Si su texto no sirve, entra el de reserva y se avisa en la ventana negra
let puesto='';async function ponPersonaje(d){if(puesto===d.personaje)return;puesto=d.personaje;let r=await PERSONAJE.leer(d.personaje).catch(()=>({p:null,fallas:[]})),reserva=false;
 if(!r.p?.capas.CABEZA||!r.p.capas.CUERPO){reserva=true;const x=await PERSONAJE.leer(d.reserva);if(puesto!==d.personaje)return;P=x.p}else if(puesto===d.personaje)P=r.p;manda({tipo:'personaje',reserva,fallas:r.fallas})}
let enlace,ultimo='';
const manda=d=>{const va=enlace?.readyState===1;if(va)enlace.send(JSON.stringify(d));return va};
function conecta(){enlace=new WebSocket(`ws://${location.host}/ws${location.search}`);enlace.onopen=()=>{fila.length=0;grandes.length=0;ultimo=''};enlace.onmessage=e=>{const d=JSON.parse(e.data);RECIBE[d.tipo]?.(d)};enlace.onclose=()=>{if(!apagado)setTimeout(conecta,2000)}}
setInterval(()=>{const ids=fila.map(p=>p.id),o=ids.join('|');if(o!==ultimo&&enlace?.readyState===1){ultimo=o;manda({tipo:'orden',ids})}},250);
// Música de fondo: baja mientras el personaje habla
let volumen=0;const musica=new Audio('musica.mp3');musica.loop=true;
const musicaA=x=>{musica.volume=lim(volumen*x,0,1)};
addEventListener('click',()=>{prepararSonido();ctx.resume();if(volumen)musica.play().catch(()=>{})});
// ---- Cuadro por cuadro ----
let ant=0;
function cuadro(dt){T+=dt;if(!P)return;avanzar();moverFila(dt);tiembla=Math.max(0,tiembla-dt*4);
 c.setTransform(1,0,0,1,0,0);c.drawImage(P.capas.FONDO||FONDO0,0,0,W,H);if(tiembla>0)c.translate(az(-9,9)*tiembla,az(-9,9)*tiembla);
 ambiente();adorno();pinata(dt);MUEBLE().atras(c,P.col,T);PERSONAJE.cuerpo(c,P,M,T,dt);PERSONAJE.brazo(c,P,{...M,oy:M.oy+Math.sin(T*1.5)*3},1);MUEBLE().techo(c,P.col,T,destello);puestoFrente();MUEBLE().encima(c,P.col,T,M.boca);cinta(dt);letrero();
 if(fila.length>5){papel(caja(20,960,120,52,8),'#fff1d6',4,6);letra('+'+(fila.length-5),80,997,34,'#2a1420')}
 carta();for(const p of[...fila].reverse())dibujaPersona(p);
 mazo();PERSONAJE.brazo(c,P,M,-1);if(M.caja)cajaRegalo();
 for(const p of sueltos)dibujaPersona(p);escena();estrella();dibujaDulces(dt)}
function cajaRegalo(){const x=M.mx-34,y=M.my-44;if(M.caja[0]==='#ffc93c'){c.save();c.translate(x,y-10);c.scale(M.ce,M.ce);c.rotate(T*.8);c.globalAlpha=.75;c.fillStyle='#ffe59a';c.fill(RAYOS(104,146,22));c.restore()}regalo(x,y,M.ce,M.caja)}
const FONDO0=lienzo(8,H,g=>{const d=g.createLinearGradient(0,0,0,H);d.addColorStop(0,'#16233f');d.addColorStop(.6,'#35608a');d.addColorStop(.61,'#6b4a56');d.addColorStop(1,'#3d2438');g.fillStyle=d;g.fillRect(0,0,8,H)});
function ciclo(ms){const dt=Math.min(.05,(ms-ant)/1000||0);ant=ms;cuadro(dt);requestAnimationFrame(ciclo)}
Promise.all([document.fonts.load('400 80px Rotulo'),document.fonts.load('700 30px Rubik'),document.fonts.load('500 30px Rubik')]).catch(()=>{}).then(()=>{conecta();guion();requestAnimationFrame(ciclo)});
window.escena={manda,Z,K,N,MARCA,RECIBE,get P(){return P},fila,sueltos,grandes,M,get dicho(){return dicho},get T(){return T}};
}
