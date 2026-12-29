const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const colors=['#48e6d3','#ff82ac','#ffb54b','#ae93ff'],labels=['Quando','Dove','Come','Perché']
const paths={help:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17v.1',sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',home:'M3 11l9-8 9 8v10h-6v-7H9v7H3z',lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3'}
function icon(i,n=20){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'}
for(let i=1;i<=95;i++)$('#sky').innerHTML+='<i class="'+(i%6?'':'star')+'" style="left:'+((i*73.13)%100)+'%;top:'+((i*i*13.7)%100)+'%;color:'+colors[i%4]+';opacity:'+(i%6?.38:.77)+';width:'+(i%6?3:16)+'px;aspect-ratio:1"></i>'
function avatar(i){
const shapes=[
'<path d="M22 148V86Q21 39 69 35L59 19M69 35Q138 23 138 88V148"/><circle cx="57" cy="15" r="11"/><path d="M34 59Q39 49 50 47" stroke="white" opacity=".8"/>',
'<path d="M30 147Q0 121 23 92Q-1 56 39 45Q43 7 80 28Q119 7 122 46Q161 53 138 92Q161 120 130 147Z"/>',
'<path d="M14 148L18 37Q18 19 32 28L57 45Q78 38 102 45L128 27Q142 20 142 38L146 148Z"/><path d="M29 49V39L42 50M119 50L131 39V49" fill="#9f482f" stroke="none"/>',
'<path d="M17 148V83Q15 48 48 40L38 19Q36 9 48 14L74 34L88 9Q94 1 99 14L103 38Q146 48 143 90V148Z"/>'
]
let eyes=''
for(let x of [57,103])eyes+='<ellipse cx="'+x+'" cy="80" rx="21" ry="25" fill="white"/><ellipse cx="'+(x+(i<2?5:-5))+'" cy="81" rx="9" ry="14" fill="#18112e"/><circle cx="'+(x+(i<2?8:-2))+'" cy="75" r="4" fill="white" stroke="none"/>'
return '<svg viewBox="0 0 160 136" aria-hidden="true" fill="'+['#14c8ba','#ff5093','#ff9127','#9061fa'][i]+'" stroke="#19112e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate('+[6,-5,4,-6][i]+' 80 85)">'+shapes[i]+eyes+'<path d="M28 105h10m84 0h10" stroke="#ad2868" opacity=".5" stroke-width="8"/>'+['<path d="M65 110Q80 136 96 110Z" fill="#351536"/>','<path d="M69 111Q81 126 92 110" fill="none"/>','<path d="M61 111Q73 125 80 110Q89 125 100 111" fill="none"/>','<path d="M61 110Q79 141 100 107Z" fill="white"/>'][i]+'</g></svg>'
}
let names=[1,2,3,4].map(n=>'Giocatore '+n), all=[0,1,2,3], winners=[],active=[],q,count,hints,phase='home',sound=true,ctx,bag=[]
function esc(t){return t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
const nameOf=i=>esc(names[i]),tone=(...notes)=>{if(!sound||!window.AudioContext)return;ctx??=new AudioContext();notes.forEach((f,i)=>{let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.1;o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.26)})}
function nav(){
$('nav').innerHTML='<button onclick="rules()">'+icon('help')+' Regole</button>'+(phase==='home'?'<button class="library" onclick="library()">'+icon('edit',17)+' I miei enigmi</button>':'<button title="Torna alla sala" onclick="leave()">'+icon('home')+'</button>')+'<button title="'+(sound?'Disattiva':'Attiva')+' audio" onclick="sound=!sound;nav();tone(660)">'+icon(sound?'sound':'mute')+'</button><button title="Schermo intero" onclick="full()">'+icon('full')+'</button>'
}
function full(){if(window.chrome?.webview)chrome.webview.postMessage('full');else if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}
function pop(html){modal.innerHTML=html;modal.showModal();$('dialog input')?.select()}
const closeBtn='<br><button class="small" onclick="modal.close()">Annulla</button>'
function rules(){pop('<h2>Come si gioca</h2><p>Con il QR, premi «Mi prenoto!» sul telefono. Il primo nome ricevuto dal PC resta evidenziato. Se la risposta è sbagliata, il conduttore riapre le prenotazioni.</p><p>Senza telefoni, chi si prenota per primo a voce ha il diritto di rispondere. Il conduttore decide chi ha chiamato per primo.</p><p>Se la risposta è sbagliata, tutti possono prenotarsi di nuovo. Se è corretta, tocca il nome di chi ha indovinato e conferma la qualificazione.</p><p>Chi indovina si qualifica e lascia la gara. Si gioca in quattro, poi in tre e infine in due. L’ultimo rimasto è eliminato.</p><button class="cta" onclick="modal.close()">Ho capito</button>')}
function leave(){pop('<h2>Uscire dalla partita?</h2><p>Perderai i risultati di queste manche.</p><button class="cta" onclick="modal.close();home()">Esci</button>'+closeBtn)}
function home(){phase='home';winners=[];caller=-1;nav();main.innerHTML='<h1>Indizio<b>4</b></h1><p class="sub">Quando, dove, come e perché?</p><div class="tag">In gara</div><div class="grid">'+all.map(i=>'<button class="card" style="--c:'+colors[i]+'" onclick="edit('+i+')"><div class="face">'+avatar(i)+'</div><div class="name">'+nameOf(i)+icon('edit',16)+'</div></button>').join('')+'</div><button class="cta" onclick="setup()"><svg width="22" height="24" viewBox="0 0 22 24"><path fill="currentColor" d="M2 3Q2 0 5 2L20 11Q22 12 20 14L5 23Q2 24 2 21Z"/></svg> Prepara partita</button><p class="note">4 giocatori &nbsp; • &nbsp; 3 manche &nbsp; • &nbsp; 3 qualificati</p>'+(custom.length?'<button class="small" onclick="library()">'+modeText()+' · Modifica</button>':'')+'';homeButtons()}
function edit(i){pop('<h2>Giocatore '+(i+1)+'</h2><form><input aria-label="Nome" maxlength="13" required autocomplete="off"><button class="cta">Salva nome</button></form>'+closeBtn);let a=$('input');a.value=names[i];a.select();a.oninput=()=>a.setCustomValidity('');$('form').onsubmit=e=>{e.preventDefault();let v=a.value.trim();if(!v||names.some((n,j)=>i!==j&&n.toLowerCase()===v.toLowerCase())){a.setCustomValidity('Inserisci un nome diverso dagli altri.');return a.reportValidity()}names[i]=v;modal.close();home()}}
function start(){winners=[];
 const chosen=slots.filter(i=>i>=0).map(i=>norm(custom[i][0]))
 bag=deck.filter(row=>!row[0].split('/').some(v=>chosen.includes(norm(v))))
 planned=slots.map(i=>i<0?drawStandard():custom[i])
 tone(440,554,660);next()}
function drawStandard(){return bag.splice(Math.floor(Math.random()*bag.length),1)[0]}
function next(){caller=-1;epoch++;q=planned[winners.length];active=all.filter(i=>!winners.includes(i));count=1;hints=0;phase='play';nav();board()}
function solution(){return q[0].split('/')[0]}
function reveal(){if(modal.open||phase!=='play')return;if(count<4)count++;else hints++;tone(550,750);board()}
function board(){
let pos=0,mask=solution().replace(/[\p{L}\p{N}]/gu,l=>++pos<=hints?l:'_')
main.innerHTML='<div class="round">MANCHE '+(winners.length+1)+' DI 3 '+[0,1,2].map(n=>'<span class="dot '+(n<=winners.length?'on':'')+'"></span>').join('')+'</div><h2>Qual è la soluzione?</h2><div class="clues">'+labels.map((l,i)=>'<div class="clue '+(i<count?'shown':'hidden')+'"><b>'+l+'?</b>'+(i<count?esc(q[i+1]):icon('lock'))+'</div>').join('')+'</div>'+(hints?'<p style="letter-spacing:4px;margin-top:12px;font-weight:1000">'+esc(mask.toUpperCase())+'</p>':'')+'<div class="actions">'+(count<4||hints<pos-1?'<button class="cta" onclick="reveal()">'+(count<4?'Scopri il prossimo indizio':'Scopri una lettera')+'</button>':'')+''+(bag.length?'<button class="ghost" onclick="skip()">Cambia enigma</button>':'')+'</div><div class="roster">'+active.map(i=>'<button style="color:'+colors[i]+'" onclick="confirmWinner('+i+')">'+nameOf(i)+'</button>').join('')+'</div>'
 hintText=hints?mask.toUpperCase():''
 if(room&&caller>=0){
  main.querySelectorAll('.roster button').forEach((el,k)=>{el.disabled=active[k]!==caller})
  main.querySelector('.roster').insertAdjacentHTML('afterend','<button class="ghost reset" onclick="releaseCall()">Riapri prenotazioni</button>')
 }
 sync()
}
function confirmWinner(i){
 if(room&&caller>=0&&caller!==i)return
 pop('<h2 style="color:'+colors[i]+'">'+nameOf(i)+'</h2><p>Confermi la qualificazione?</p><button class="cta confirm" onclick="award('+i+')">Conferma</button>'+closeBtn)
}
function skip(){pop('<h2>Cambiare enigma?</h2><p>Questa manche userà un altro enigma di serie. Le altre manche resteranno invariate.</p><button class="cta" onclick="modal.close();planned[winners.length]=drawStandard();next()">Cambia</button>'+closeBtn)}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim().replace(/^(il |lo |la |le |gli |i |un |una |uno |l[’']|un[’'])/,'').replace(/[^a-z0-9]/g,'')}
function award(i){
 if(phase!=='play'||!active.includes(i))return
 if(room&&caller>=0&&caller!==i){modal.close();return}
 modal.close()
 winners.push(i);phase='win';sync();tone(523,659,784,1046);main.innerHTML='<div style="width:155px">'+avatar(i)+'</div><h2 style="color:'+colors[i]+'">'+nameOf(i)+'</h2><p class="sub">Passi al gioco successivo!</p><div class="answer">'+esc(solution())+'</div><button class="cta" onclick="'+(winners.length===3?'results()':'next()')+'">'+(winners.length===3?'Risultati finali':'Manche '+(winners.length+1)+' · '+(4-winners.length)+' giocatori')+'</button>'}
function results(){phase='end';sync();main.innerHTML='<h2>Risultati finali</h2><p class="sub" style="margin:15px auto 24px">Tre giocatori passano al gioco successivo</p>'+winners.concat(all.filter(i=>!winners.includes(i))).map((i,n)=>'<div class="row" style="--c:'+colors[i]+'">'+avatar(i)+'<strong>'+nameOf(i)+'</strong><b>'+(n===3?'ELIMINATO':'QUALIFICATO · '+(n+1))+'</b></div>').join('')+'<button class="cta" onclick="home()">Nuova partita</button>'}
document.addEventListener('keydown',e=>{if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||modal.open)return;if(e.key==='Escape'&&window.chrome?.webview)chrome.webview.postMessage('exit')})
home()
