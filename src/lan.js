let revision=0,room='',players=[],caller=-1,epoch=0,localNames=[],hintText=''
const bridge=window.chrome?.webview
function openRoom(){
 if(!bridge){pop('<h2>Gioca con i telefoni</h2><p>Apri Indizio4.exe sul PC e scegli «Invita con QR». I giocatori potranno entrare dal browser del telefono in modalità locale.</p><button class="ghost" onclick="modal.close()">Chiudi</button>');return}
 if(room)return lobby()
 localNames=names.slice()
 bridge.postMessage('open')
}
function stopRoom(){
 if(!room)return
 bridge.postMessage('stop')
 room='';names=localNames;players=[];caller=-1;winners=[]
 modal.close();home()
}
function lobby(){
 const qr=qrcode(0,'M');qr.addData(room);qr.make()
 pop('<h2>Entra in partita</h2><p class="note">Usa il Wi-Fi dello stesso router del PC. Scansiona il codice e scegli il tuo nome.</p><div id="qr">'+qr.createSvgTag(5,4*5)+'</div><div class="address">'+esc(room)+'</div><button class="small" onclick="copyRoom(this)">Copia link</button><div id="joined"></div><button class="cta" id="ready" onclick="setup()">Prepara partita</button><br><button class="small" onclick="modal.close()">Riduci</button><button class="small" onclick="stopRoom()">Chiudi sala</button>')
 refreshLobby()
}
function refreshLobby(){
 if(!$('#joined')||!modal.open)return
 $('#joined').innerHTML='<b>'+players.length+' / 4 giocatori</b>'+players.map((p,i)=>'<div style="color:'+colors[i]+'">'+esc(p.name)+' <button class="small" aria-label="Rimuovi giocatore '+(i+1)+'" onclick="removePlayer('+i+')">×</button></div>').join('')
 $('#ready').disabled=players.length!==4
}
function removePlayer(i){players.splice(i,1);refreshPlayers()}
function refreshPlayers(){
 names=all.map(i=>players[i]?.name||'In attesa…')
 home();refreshLobby()
}
function sync(){
 if(!room)return
 const playing=phase==='play'
 bridge.postMessage('state:'+JSON.stringify({revision:++revision,phase,epoch,caller,players:players.map(({id,name})=>({id,name})),winners,
 clues:playing?q.slice(1,count+1):[],letters:playing?hintText:'',solution:phase==='win'?solution():''}))
}
function receive(raw){
 let a;try{a=JSON.parse(raw)}catch{return}
 if(!room||!a||typeof a.id!=='string'||typeof a.key!=='string'||!/^([a-f0-9]{32})$/.test(a.id)||!/^[a-f0-9]{32}$/.test(a.key))return
 const i=players.findIndex(p=>p.id===a.id)
 if(a.type==='join'&&phase==='home'&&i<0&&players.length<4&&typeof a.name==='string'){
  const name=a.name.trim()
  if(!name||name.length>13||/[\x00-\x1f]/.test(name)||players.some(p=>p.name.toLowerCase()===name.toLowerCase()))return
  players.push({name,id:a.id,key:a.key});refreshPlayers();tone(600,800)
 }else if(a.type==='buzz'&&phase==='play'&&a.epoch===epoch&&caller<0&&active.includes(i)&&players[i].key===a.key){
  caller=i;board();tone(960,720)
 }
}
function releaseCall(){
 if(!room||phase!=='play')return
 caller=-1;epoch++;board()
}
bridge?.addEventListener('message',e=>{
 const m=e.data
 if(typeof m!=='string')return
 if(m.startsWith('room:')){
  modal.onclose=null;room=m.slice(5);players=[];winners=[];caller=-1;refreshPlayers();lobby()
 }else if(m.startsWith('action:'))receive(m.slice(7))
 else if(m.startsWith('error:')){modal.onclose=null;if(room)stopRoom();pop('<h2>Sala non disponibile</h2><p>'+esc(m.slice(6))+'</p>'+closeBtn)}
})
function homeButtons(){
 if(room){
  main.querySelectorAll('.card').forEach(el=>{el.disabled=true;el.querySelector('.name svg')?.remove()})
  main.querySelector('.cta').textContent=players.length===4?'Prepara partita':'Apri sala · '+players.length+' / 4'
 }
 main.querySelector('.cta').insertAdjacentHTML('beforebegin','<button class="ghost invite" onclick="openRoom()"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 1h6v6H1zM13 1h6v6h-6zM1 13h6v6H1zM12 11v4h4v4m3-8v4m-8 4h2"/></svg>'+(room?'Mostra QR · '+players.length+'/4':'Invita con QR')+'</button>')
 sync()
}
async function copyRoom(button){
 try{await navigator.clipboard.writeText(room);button.textContent='Link copiato'}
 catch{const selection=getSelection();selection.selectAllChildren($('.address'));button.textContent='Premi Ctrl+C'}
}
