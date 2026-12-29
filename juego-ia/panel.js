// Botones para probar el juego sin saber comandos. Solo salen en modo prueba y nunca en la dirección de OBS (?live=1).
{
const $=i=>document.getElementById(i),pide=d=>{if(!escena.manda({tipo:'prueba',...d}))$('dice').textContent='La ventana negra está cerrada. Vuelve a abrir iniciar.';else $('dice').textContent=''};
const PLURAL={peticion:'¿Qué pide?',juez:'¿Qué confiesa?',adivino:'¿Qué pregunta?'};
window.panel=d=>{if(!d.prueba||/[?&]live=1/.test(location.search))return;document.body.classList.add('prueba');$('panel').hidden=false;$('quien').textContent=d.nombre;$('que').textContent=PLURAL[d.juego];$('texto').placeholder=d.ejemplo;$('romper').textContent=`3. Regalo grande: rompe ${d.rompe}`;$('ia').hidden=d.con_ia;document.querySelectorAll('#juegos button').forEach(b=>{b.classList.toggle('f',b.dataset.j===d.juego);b.setAttribute('aria-pressed',b.dataset.j===d.juego)})};
document.querySelectorAll('#juegos button').forEach(b=>b.onclick=()=>pide({accion:'juego',juego:b.dataset.j}));
document.querySelectorAll('#panel [data-a]').forEach(b=>b.onclick=()=>pide({accion:b.dataset.a}));
$('escribe').onsubmit=e=>{e.preventDefault();const t=$('texto').value.trim()||$('texto').placeholder;pide({accion:'comentario',nombre:$('nombre').value.trim()||'Ana',texto:t});$('texto').value=''};
$('decir').onsubmit=e=>{e.preventDefault();pide({accion:'decir',texto:$('frase').value.trim()||'Hola a todos, bienvenidos.'});$('frase').value=''};
}
