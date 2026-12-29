// Lee mi-personaje.txt, revisa que esté bien y le da vida. La IA solo dibuja; aquí se mueve todo.
const PERSONAJE=(()=>{
const TAU=Math.PI*2,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),via=d=>new Path2D(d);
const SECCIONES=['DATOS','PERSONALIDAD','FRASES','OJOS','BOCA','BRAZOS','MANO','ATRAS','CUERPO','CABEZA','FRENTE','SUELTO','FONDO','SORPRESA','FIN'];
const DIBUJOS={MANO:[-60,-60,120,120],ATRAS:[0,0,600,700],CUERPO:[0,0,600,700],CABEZA:[0,0,600,700],FRENTE:[0,0,600,700],SUELTO:[0,0,600,700],FONDO:[0,0,1080,1920],SORPRESA:[0,0,400,400]};
const VOCES=['hombre joven','hombre adulto','hombre mayor','mujer joven','mujer joven 2','mujer madura'];
const PERMITIDAS=new Set('svg g path circle ellipse rect line polyline polygon defs lineargradient radialgradient stop clippath mask use title desc'.split(' '));
const llano=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
// "[CABEZA]", "## CABEZA", "=== CABEZA ===" o "**[SUELTO 1]**" abren sección
function partir(texto){const s={},sueltos=[];let act=null;
 for(const l of texto.replace(/\r/g,'').split('\n')){const m=llano(l).match(/^[\s#*=\-_`>\[]*([A-Z]+)(?:[ _]?\d+)?[\s#*=\-_`:\]]*$/);
  if(m&&SECCIONES.includes(m[1])){act={t:[]};if(m[1]==='SUELTO')sueltos.push(act);else if(!s[m[1]]?.t.join('').trim())s[m[1]]=act;continue}
  if(/^\s*(```|~~~)/.test(l))continue;if(act)act.t.push(l)}
 const r={};for(const k in s)r[k]=s[k].t.join('\n').trim();r.SUELTO=sueltos.map(x=>x.t.join('\n').trim()).filter(Boolean);return r}
function claves(t){const r={};for(const l of(t||'').split('\n')){const m=l.match(/^[\s*\-]*([\p{L}_0-9 ]+?)\s*[*]*\s*[=:]\s*(.+)$/u);if(m){const k=llano(m[1]).trim().replace(/ /g,'_');(r[k]??=[]).push(m[2].replace(/\*+$/,'').trim())}}return r}
const nums=t=>(String(t??'').match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
const esColor=t=>/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t||'');
function limpiarSvg(t,nombre,fallas){
 const i=t.search(/<svg/i);if(i<0){fallas.push(`[${nombre}] no tiene ningún <svg>.`);return null}
 if(!/<\/svg>/i.test(t))fallas.push(`[${nombre}] está cortado: falta el cierre </svg>. Vuelve a escribir esa sección completa.`);
 const d=new DOMParser().parseFromString(t.slice(i).replace(/[“”]/g,'"'),'text/html').querySelector('svg');if(!d)return null;
 const quitadas=new Set;
 for(const e of[...d.querySelectorAll('*')]){const n=e.tagName.toLowerCase();if(!PERMITIDAS.has(n)){quitadas.add(n);e.remove();continue}}
 for(const e of[d,...d.querySelectorAll('*')])for(const a of[...e.attributes])if(/^on/i.test(a.name)||/href$/i.test(a.name)&&!a.value.startsWith('#')||/url\((?!["']?#)/i.test(a.value)||a.name==='class')e.removeAttribute(a.name);
 if(quitadas.size)fallas.push(`[${nombre}] usa etiquetas que no se permiten (${[...quitadas].join(', ')}). Dibuja solo con path, circle, ellipse, rect, line, polygon y degradados.`);
 const ids=new Set([...d.querySelectorAll('[id]')].map(e=>e.id)),rotas=[...new Set([...d.outerHTML.matchAll(/url\((?:&quot;|["'])?#([^)"'&]+)/g)].map(m=>m[1]))].filter(x=>!ids.has(x));
 if(rotas.length)fallas.push(`[${nombre}] usa ${rotas.join(', ')}, pero no está definido en su <defs>. Defínelo ahí o usa un color liso.`);
 const v=DIBUJOS[nombre];d.setAttribute('viewBox',v.join(' '));d.removeAttribute('style');d.removeAttribute('width');d.removeAttribute('height');d.removeAttribute('preserveAspectRatio');d.setAttribute('xmlns','http://www.w3.org/2000/svg');
 // medidas reales de lo dibujado
 const f=document.createElement('div');f.style.cssText='position:absolute;left:-9999px;top:0;width:600px;height:700px;visibility:hidden';d.setAttribute('width',v[2]);d.setAttribute('height',v[3]);f.append(d);document.body.append(f);
 let b;try{b=d.getBBox()}catch{}const piezas=d.querySelectorAll('path,circle,ellipse,rect,line,polyline,polygon').length;f.remove();
 if(!piezas||!b||!b.width&&!b.height){fallas.push(`[${nombre}] está vacío: no se dibujó nada.`);return null}
 return{svg:new XMLSerializer().serializeToString(d),b,piezas,v}}
function pintar(q,esc){return new Promise(ok=>{const im=new Image,w=q.v[2]*esc,h=q.v[3]*esc;im.onload=()=>{const l=document.createElement('canvas');l.width=w;l.height=h;l.getContext('2d').drawImage(im,0,0,w,h);ok(l)};im.onerror=()=>ok(null);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(q.svg.replace('<svg',`<svg `).replace(/ width="[^"]*"/,` width="${w}"`).replace(/ height="[^"]*"/,` height="${h}"`))})}
async function leer(texto){
 const s=partir(texto),fallas=[],avisos=[],p={capas:{},sueltos:[]};
 if(!s.DATOS&&!s.CABEZA&&!s.CUERPO)return{p:null,fallas:['No encontré las secciones. El texto debe tener [DATOS], [OJOS], [CUERPO], [CABEZA] y las demás, cada una con su nombre entre corchetes en su propio renglón.'],avisos};
 for(const k of['DATOS','PERSONALIDAD','FRASES','OJOS','BOCA','BRAZOS','MANO','CUERPO','CABEZA'])if(!s[k])fallas.push(`Falta la sección [${k}].`);
 const d=claves(s.DATOS),uno=(k,def)=>d[k]?.[0]??def,color=(o,k,def)=>{const t=(o[k]?.[0]||'').match(/#[0-9a-f]{3,8}\b/i)?.[0];if(!t){if(o[k])fallas.push(`${k} debe ser un color como #ffb000.`);return def}return esColor(t)?t:def};
 p.nombre=uno('NOMBRE','Personaje').replace(/^["']|["']$/g,'').slice(0,24);p.letrero=uno('LETRERO',p.nombre).replace(/^["']|["']$/g,'');
 if(p.letrero.length>24)fallas.push(`LETRERO tiene ${p.letrero.length} letras. El máximo es 24.`);p.letrero=p.letrero.slice(0,28);
 const voz=uno('VOZ','').toLowerCase().trim();p.voz=VOCES.includes(voz)?voz:'hombre adulto';if(p.voz!==voz)fallas.push(`VOZ debe ser exactamente una de estas: ${VOCES.join(', ')}.`);
 p.rompe=uno('SE_ROMPE','');if(p.rompe.length>28)avisos.push('SE_ROMPE debe ser corto, como: la piñata.');p.adorno=llano(uno('ADORNO','ninguno'));p.ambiente=llano(uno('AMBIENTE','estrellas'));
 if(!/PAPEL|LUCES|BANDER|NINGUN/.test(p.adorno))fallas.push('ADORNO debe ser: papel picado, banderines, luces o ninguno.');
 if(!/ESTREL|NIEVE|BURBU|HOJAS|CHISPAS|NINGUN/.test(p.ambiente))fallas.push('AMBIENTE debe ser: estrellas, nieve, burbujas, hojas, chispas o ninguno.');
 p.col={};for(const[k,def]of Object.entries({TOLDO_1:'#d81e6a',TOLDO_2:'#fff1d6',MOSTRADOR:'#0c7a63',BARRA:'#ffb000',POSTES:'#7a3b1e',LETRERO_FONDO:'#fff1d6',LETRERO_TEXTO:'#cf2233'}))p.col[k]=color(d,k,def);
 p.personalidad=s.PERSONALIDAD||'';const fr=claves(s.FRASES);p.frases=(s.FRASES||'').split('\n').map(x=>x.replace(/^[\s*\-\d.)]+/,'').replace(/^["“]|["”]$/g,'').replace(/^[A-ZÁÉÍÓÚÑ_ ]+=\s*/,'').trim()).filter(x=>x.length>3);
 if(s.FRASES&&p.frases.length<4)fallas.push('[FRASES] necesita al menos 4 frases, una por renglón.');
 // ojos y boca
 const o=claves(s.OJOS);p.ojos=[...(o.OJO||[]),...Object.keys(o).filter(k=>/^OJO_/.test(k)).flatMap(k=>o[k])].map(nums).filter(n=>n.length>=4).slice(0,5);
 if(s.OJOS&&!p.ojos.length)fallas.push('[OJOS] necesita un renglón por ojo con cuatro números: OJO = x, y, ancho, alto');if(!p.ojos.length)p.ojos=[[254,274,19,21],[346,274,19,21]];
 for(const e of p.ojos){e[2]=lim(e[2],5,90);e[3]=lim(e[3],5,90)}
 p.eo={est:llano(o.ESTILO?.[0]||'normal'),blanco:color(o,'BLANCO','#ffffff'),iris:color(o,'IRIS','#2a1620'),pupila:color(o,'PUPILA','#1a1016'),linea:color(o,'LINEA','#3a1a1a')};
 const bo=claves(s.BOCA),bn=nums(bo.POSICION?.[0]);p.boca=bn.length>=3?bn:[300,374,76];if(s.BOCA&&bn.length<3)fallas.push('[BOCA] necesita POSICION = x, y, ancho');p.boca[2]=lim(p.boca[2],16,260);
 p.eb={est:llano(bo.ESTILO?.[0]||'normal'),dentro:color(bo,'DENTRO','#6d1526'),lengua:color(bo,'LENGUA','#e8627a')};
 const br=claves(s.BRAZOS),hn=nums(br.HOMBROS?.[0]);p.hombros=hn.length>=3?hn:[121,479,511];p.hombros=[lim(p.hombros[0],60,290),lim(p.hombros[1],310,540),lim(p.hombros[2],430,600)];
 p.br={izq:color(br,'COLOR_IZQUIERDO','#d92a3b'),der:color(br,'COLOR_DERECHO','#bb1c2d'),puno:/NINGUN/.test(llano(br.PUNO?.[0]||''))?null:color(br,'PUNO',null),grosor:lim(nums(br.GROSOR?.[0])[0]||74,16,100)};
 // dibujos
 const q={};for(const k of['MANO','ATRAS','CUERPO','CABEZA','FRENTE','FONDO','SORPRESA'])if(s[k]&&!/^\W*NINGUN[OA]\W*$/.test(llano(s[k])))q[k]=limpiarSvg(s[k],k,fallas);
 if(q.CABEZA&&q.CUERPO){const a=q.CABEZA.b,b=q.CUERPO.b;
  if(b.y>a.y+a.height+2)fallas.push(`Hay un hueco entre la cabeza (termina en y=${Math.round(a.y+a.height)}) y el cuerpo (empieza en y=${Math.round(b.y)}). Deben encimarse al menos 20 unidades.`);
  if(b.y+b.height<650)fallas.push(`[CUERPO] termina en y=${Math.round(b.y+b.height)}. Debe llegar a y=700 para que no se vea cortado detrás del mostrador.`);
  if(a.height<220)fallas.push(`[CABEZA] mide ${Math.round(a.height)} de alto y se ve muy chica. Debe medir entre 300 y 460.`);
  if(a.y<-5||a.x<-5||a.x+a.width>605)fallas.push('[CABEZA] se sale del lienzo de 600 x 700.');
  if(p.ojos.some(e=>e[0]<a.x||e[0]>a.x+a.width||e[1]<a.y||e[1]>a.y+a.height))fallas.push('Hay ojos fuera de la cabeza. Corrige las coordenadas de [OJOS].');
  if(p.boca[0]<a.x||p.boca[0]>a.x+a.width||p.boca[1]<a.y||p.boca[1]>a.y+a.height)fallas.push('La boca quedó fuera de la cabeza. Corrige POSICION en [BOCA].');
  if(q.CABEZA.piezas<7)avisos.push(`[CABEZA] solo tiene ${q.CABEZA.piezas} piezas. Con 12 o más, entre sombras, luces y detalles, se verá mejor.`);
  if(q.CUERPO.piezas<5)avisos.push(`[CUERPO] solo tiene ${q.CUERPO.piezas} piezas. Con 8 o más se verá mejor.`)}
 if(q.FONDO){const b=q.FONDO.b;if(b.width<1070||b.height<1900)fallas.push('[FONDO] no cubre todo el lienzo de 1080 x 1920. Empieza con un rect que lo llene.');if(q.FONDO.piezas<8)avisos.push('[FONDO] tiene muy pocas piezas y se verá vacío.')}
 for(const k in q)if(q[k])p.capas[k]=await pintar(q[k],k==='FONDO'?1:k==='SORPRESA'?1.5:1.7);
 const cubre=(l,x,y,rx,ry)=>{const e=l.width/600,d=l.getContext('2d').getImageData(Math.max(0,(x-rx*.7)*e),Math.max(0,(y-ry*.7)*e),Math.max(1,rx*1.4*e),Math.max(1,ry*1.4*e)).data;let q=0;for(let i=3;i<d.length;i+=4)q+=d[i];return q/(d.length/4)/255};
 // Si algo de [FRENTE] tapa los ojos o la boca (máscara, antifaz, bigote bajo), esas piezas se pasan detrás de ellos.
 if(p.capas.FRENTE){const bz=[p.boca[0],p.boca[1]+p.boca[2]*.16,p.boca[2]*.3,p.boca[2]*.14],tapaO=(l,u)=>p.ojos.some(e=>cubre(l,...e)>u),tapaB=(l,u)=>cubre(l,...bz)>u,o=tapaO(p.capas.FRENTE,.45),bt=tapaB(p.capas.FRENTE,.6);
  if(o||bt){const arma=ls=>{const d=new DOMParser().parseFromString(q.FRENTE.svg,'image/svg+xml').documentElement;[...d.children].filter(x=>!/^(defs|title|desc|lineargradient|radialgradient|clippath|mask)$/i.test(x.tagName)).forEach((x,i)=>{if(ls&&!ls(i))x.remove()});return d},pon=async ls=>{const d=arma(ls);return await pintar({...q.FRENTE,svg:new XMLSerializer().serializeToString(d)},1.7)};
   const n=arma().querySelectorAll(':scope > :not(defs)').length;let ult=-1;for(let i=0;i<n;i++){const l=await pon(k=>k===i);if(l&&(o&&tapaO(l,.2)||bt&&tapaB(l,.2)))ult=i}
   if(ult<0)ult=n-1;p.capas.TRAS=await pon(k=>k<=ult);p.capas.FRENTE=await pon(k=>k>ult);
   if(p.capas.FRENTE&&(tapaO(p.capas.FRENTE,.45)||tapaB(p.capas.FRENTE,.6))){p.capas.TRAS=await pon();p.capas.FRENTE=null}}}
 for(const t of s.SUELTO.slice(0,6)){const g=claves(t.split(/<svg/i)[0]),n=nums(g.GIRO?.[0]),x=limpiarSvg(t,'SUELTO',fallas);if(!x)continue;if(n.length<2)fallas.push('Cada [SUELTO] necesita GIRO = x, y con el punto donde se une al personaje.');
  p.sueltos.push({l:await pintar(x,1.7),x:n[0]??x.b.x+x.b.width/2,y:n[1]??x.b.y,atras:/ATRAS/.test(llano(g.CAPA?.[0]||'')),a:0,v:0,k:.85+p.sueltos.length*.12%.5,f:p.sueltos.length*1.7,d:(x.b.y+x.b.height/2)<(n[1]??x.b.y)?-1:1})}
 return{p,fallas,avisos}}
// ---- Movimiento ----
const S='rgba(20,10,30,.28)';
function estado(){return{mx:560,my:1075,ox:975,oy:1048,boca:0,feliz:.4,miraX:0,miraY:.2,bajo:0,parp:2,gx:0,gy:0,risa:0,ant:0}}
function capa(c,l,w,h,dx=6,dy=9){if(!l)return;c.save();if(dx||dy){const m=c.getTransform();c.shadowColor=S;c.shadowOffsetX=dx*m.a;c.shadowOffsetY=dy*m.a}c.drawImage(l,0,0,w,h);c.restore()}
const X0=770,Y0=1130,E=.84,mundo=(x,y)=>[X0+(x-300)*E,Y0+(y-690)*E];
function cuerpo(c,p,M,T,dt){
 M.gx+=(M.miraX-M.gx)*Math.min(1,dt*6);M.gy+=(M.miraY-M.gy)*Math.min(1,dt*6);
 const cab=Math.sin(T*.7)*.03+Math.sin(T*1.13)*.02+M.gx*.05,sube=Math.sin(T*1.7)*4+M.bajo;
 const empuje=(cab-M.ant)/Math.max(dt,.001);M.ant=cab;
 for(const s of p.sueltos){const meta=Math.sin(T*1.3*s.k+s.f)*.06-cab*.9*s.d;s.v+=((meta-s.a)*46*s.k-s.v*3.2-empuje*.5*s.d+M.boca*Math.sin(T*17+s.f)*.9)*dt;s.a=lim(s.a+s.v*dt,-.5,.5)}
 const suelto=(s)=>{c.save();c.translate(s.x,s.y);c.rotate(s.a);c.translate(-s.x,-s.y);capa(c,s.l,600,700,5,8);c.restore()};
 c.save();c.translate(X0,Y0+sube);c.scale(E,E);c.translate(-300,-690);
 const gira=()=>{c.translate(300,430);c.rotate(cab);c.translate(-300,-430-M.boca*4)};
 c.save();c.translate(300,560);c.rotate(cab*.35);c.translate(-300,-560);capa(c,p.capas.ATRAS,600,700,8,10);c.restore();
 c.save();gira();for(const s of p.sueltos)if(s.atras)suelto(s);c.restore();
 c.save();c.translate(300,700);c.scale(1,1+Math.sin(T*1.7)*.006);c.translate(-300,-700);capa(c,p.capas.CUERPO,600,700,9,11);c.restore();
 c.save();gira();capa(c,p.capas.CABEZA,600,700,7,11);capa(c,p.capas.TRAS,600,700,3,5);boca(c,p,M,T);ojos(c,p,M,T,dt);capa(c,p.capas.FRENTE,600,700,3,5);for(const s of p.sueltos)if(!s.atras)suelto(s);c.restore();
 c.restore()}
function ojos(c,p,M,T,dt){M.parp-=dt;if(M.parp<0)M.parp=1.6+Math.random()*3.4;const cer=M.parp<.12,e=p.eo;
 for(const[x,y,rx,ry]of p.ojos){c.save();c.lineCap='round';
  if(/PANTALLA/.test(e.est)){const h=cer?.12:M.risa?.45:1;c.fillStyle=e.iris;c.shadowColor=e.iris;c.shadowBlur=16;c.beginPath();c.roundRect(x-rx+M.gx*rx*.35,y-ry*h+M.gy*ry*.25,rx*2,Math.max(5,ry*2*h),Math.min(rx,ry)*.5);c.fill();c.restore();continue}
  if(cer||M.risa){c.strokeStyle=e.linea;c.lineWidth=Math.max(5,rx*.3);c.beginPath();c.moveTo(x-rx*.85,y+ry*.2);c.quadraticCurveTo(x,y+(M.risa?-ry*.9:ry*.75),x+rx*.85,y+ry*.2);c.stroke();c.restore();continue}
  const r=Math.min(rx,ry),dx=M.gx*(rx-r*.5)*.6,dy=M.gy*(ry-r*.5)*.45;
  if(/PUNTO/.test(e.est)){c.fillStyle=e.pupila;c.beginPath();c.ellipse(x+M.gx*rx*.3,y+M.gy*ry*.25,rx,ry,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+M.gx*rx*.3+rx*.3,y+M.gy*ry*.25-ry*.35,r*.28,0,TAU);c.fill();c.restore();continue}
  const o=new Path2D;o.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=e.blanco;c.fill(o);c.save();c.clip(o);c.fillStyle=e.iris;c.beginPath();c.arc(x+dx,y+dy,r*.68,0,TAU);c.fill();c.fillStyle=e.pupila;c.beginPath();c.arc(x+dx,y+dy,r*.4,0,TAU);c.fill();c.fillStyle='rgba(40,10,40,.14)';c.fillRect(x-rx,y-ry,rx*2,ry*.45);c.restore();
  c.fillStyle='#fff';c.beginPath();c.arc(x+dx+r*.24,y+dy-r*.28,r*.2,0,TAU);c.fill();c.restore()}}
function boca(c,p,M,T){const[x,y,w]=p.boca,e=p.eb;c.save();
 if(/PANTALLA/.test(e.est)){c.fillStyle=e.lengua;for(let i=0;i<7;i++){const h=6+M.boca*w*.45*(.45+.55*Math.abs(Math.sin(T*21+i*1.9)));c.beginPath();c.roundRect(x-w/2+i*w/7+2,y-h/2,w/7-4,h,3);c.fill()}c.restore();return}
 if(M.boca<.06){c.strokeStyle=e.dentro;c.lineWidth=Math.max(5,w*.07);c.lineCap='round';c.beginPath();c.moveTo(x-w*.42,y-w*.04);c.quadraticCurveTo(x,y+w*(.1+.22*M.feliz),x+w*.42,y-w*.04);c.stroke();c.restore();return}
 const rx=w*(.34+.12*M.feliz),ry=Math.max(5,w*.07+M.boca*w*.42);c.fillStyle=e.dentro;c.beginPath();c.moveTo(x-rx,y);c.quadraticCurveTo(x,y-ry*.35,x+rx,y);c.quadraticCurveTo(x+rx*.75,y+ry*1.5,x,y+ry*1.5);c.quadraticCurveTo(x-rx*.75,y+ry*1.5,x-rx,y);c.fill();c.clip();c.fillStyle=e.lengua;c.beginPath();c.ellipse(x,y+ry*1.5,rx*.62,ry*.75,0,0,TAU);c.fill();c.restore()}
function brazo(c,p,M,lado){const hx=lado<0?M.mx:M.ox,hy=lado<0?M.my:M.oy,[sx,s0]=mundo(p.hombros[lado<0?0:1],p.hombros[2]),sy=s0+M.bajo,g=p.br.grosor*E*1.19,ex=(sx+hx)/2+lado*46,ey=Math.max(sy,hy)+36;
 const tr=k=>{c.lineWidth=g;c.lineCap=c.lineJoin='round';c.strokeStyle=k;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(ex,ey,hx,hy);c.stroke()};
 c.save();c.translate(7,10);tr(S);c.restore();tr(lado<0?p.br.izq:p.br.der);const a=Math.atan2(hy-ey,hx-ex);c.save();c.translate(hx,hy);c.rotate(a);
 if(p.br.puno){c.fillStyle=p.br.puno;c.beginPath();c.roundRect(-20,-g*.64,30,g*1.28,12);c.fill()}
 if(p.capas.MANO){if(lado>0)c.scale(1,-1);const m=c.getTransform(),q=Math.hypot(m.a,m.b);c.shadowColor=S;c.shadowOffsetX=4*q;c.shadowOffsetY=6*q;c.drawImage(p.capas.MANO,-60,-60,120,120)}else{c.fillStyle='#eeb08a';c.beginPath();c.arc(28,0,g*.5,0,TAU);c.fill()}c.restore()}
return{leer,estado,cuerpo,brazo,VOCES}})();
