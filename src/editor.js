const storageKey='indizio4.library.v1'
let custom=[],slots=[-1,-1,-1],storageError=false,planned=[]
const rounds=[0,1,2]
try{
 const data=JSON.parse(localStorage.getItem(storageKey)||'{}')
 custom=data.items||[]
 slots=data.slots||rounds.map(i=>data.enabled!==false&&custom[i]?i:-1)
}catch{storageError=true}
function saveLibrary(items,order){
 try{
  if(storageError)throw Error()
  localStorage.setItem(storageKey,JSON.stringify({items,slots:order}))
 }catch{
  $('#warning').textContent='Salvataggio non disponibile. Controlla lo spazio e le autorizzazioni per i dati locali.'
  return false
 }
 custom=items;slots=order;home();return true
}
function modeText(){return 'Manche personalizzate · '+slots.filter(i=>i>=0).length+' su 3'}
function assign(i,r,fromList){
 const order=slots.slice(),old=order.indexOf(i)
 if(old>=0&&i!==-1)order[old]=r>=0?order[r]:-1
 if(r>=0)order[r]=i
 const scroll=$('.items')?.scrollTop||0
 if(!saveLibrary(custom,order))return
 if(fromList){library('Scelta salvata');$('.items').scrollTop=scroll}
 else setup(true)
}
function library(message=''){
 pop('<h2>I miei enigmi</h2><p class="note">Scegli una manche accanto a ogni enigma. Se è già occupata, i due enigmi si scambiano di posto.</p><button class="cta" onclick="editor()">+ Nuovo enigma</button>'+
 '<div class="transfer"><button class="ghost" id="exportFile" onclick="exportLibrary()">Salva ed esporta</button><button class="ghost" id="openFile" onclick="document.getElementById(&quot;archive&quot;).click()">Importa file</button><input hidden type="file" id="archive" accept=".json,application/json" onchange="readLibrary(this)"></div><div id="warning" role="status">'+(storageError?'Archivio non disponibile':message)+'</div><div class="items">'+custom.map((row,i)=>'<div><button onclick="editor('+i+')">'+icon('edit',16)+' '+esc(row[0])+'</button><select aria-label="Manche per enigma '+(i+1)+'" onchange="assign('+i+',Number(this.value),true)"><option value="-1">Escluso</option>'+rounds.map(r=>'<option value="'+r+'" '+(slots[r]===i?'selected':'')+'>Manche '+(r+1)+'</option>').join('')+'</select><button class="small" onclick="removeItem('+i+')">Elimina</button></div>').join('')+(custom.length?'':'<p>Ancora nessun enigma. Aggiungi una soluzione e quattro indizi.</p>')+'</div><button class="ghost" onclick="setup(true)">Configura le manche</button><br><button class="small" onclick="modal.close()">Torna alla sala</button>')
}
function setup(editing=false){
 if(room&&players.length<4)return lobby()
 pop('<h2>Prepara le manche</h2><p class="note">'+(editing?'Scegli un enigma per ogni manche. Le modifiche si salvano automaticamente.':'Le soluzioni restano nascoste finché non modifichi la selezione.')+'</p><div class="schedule">'+rounds.map(r=>'<label><b>Manche '+(r+1)+' · '+(4-r)+' giocatori</b>'+(editing?'<select onchange="assign(Number(this.value),'+r+',false)"><option value="-1">Di serie · casuale</option>'+custom.map((v,i)=>'<option value="'+i+'" '+(slots[r]===i?'selected':'')+'>'+esc(v[0])+(slots.includes(i)&&slots[r]!==i?' · scambia con '+(slots.indexOf(i)+1):'')+'</option>').join('')+'</select>':'<span>'+(slots[r]===-1?'Di serie · casuale':'Enigma personale '+(slots[r]+1))+'</span>')+'</label>').join('')+'</div><div id="warning"></div>'+
 (editing?'<button class="ghost" onclick="library()">I miei enigmi</button> <button class="small" onclick="setup()">Nascondi scelte</button>':'<button class="ghost" onclick="setup(true)">'+icon('edit',16)+' Modifica manche</button>')+
 '<br><button class="cta begin" onclick="modal.close();start()">Inizia partita</button>'+closeBtn)
}
function removeItem(i){
 pop('<h2>Eliminare l’enigma?</h2><p>'+esc(custom[i][0])+'</p><div id="warning"></div><button class="cta" id="remove">Elimina</button><br><button class="small" onclick="library()">Annulla</button>')
 $('#remove').onclick=()=>{if(saveLibrary(custom.filter((_,j)=>i!==j),slots.map(n=>n===i?-1:n>i?n-1:n)))library('Enigma eliminato')}
}
function editor(index=-1){
 pop('<h2>'+(index<0?'Nuovo enigma':'Modifica enigma')+'</h2><form id="editor">'+['Parola o frase',...labels.map(l=>l+'?')].map((l,i)=>'<label>'+l+'<input autocomplete="off" required maxlength="'+(i?120:70)+'" placeholder="'+['Es. Luna','Di notte','Nel cielo','Cambia forma durante il mese','Per illuminare la notte'][i]+'"></label>').join('')+'<div id="warning" role="alert"></div><button class="cta">Salva enigma</button></form><button class="small" onclick="library()">Annulla</button>')
 const fields=[...modal.querySelectorAll('input')]
 if(index>=0)fields.forEach((f,i)=>f.value=custom[index][i])
 fields[0].select()
 $('#editor').onsubmit=e=>{
  e.preventDefault()
  const row=fields.map(f=>f.value.trim()),answer=norm(row[0])
  if(row.some(t=>!t))return $('#warning').textContent='Compila tutti i campi.'
  if(!answer||row[0].includes('/'))return $('#warning').textContent='Inserisci una soluzione senza barre oblique.'
  if(custom.some((r,i)=>i!==index&&norm(r[0])===answer))return $('#warning').textContent='Questa soluzione è già presente.'
  let items=custom.slice()
  items[index<0?items.length:index]=row
  const order=slots.slice()
  if(index<0&&order.includes(-1))order[order.indexOf(-1)]=items.length-1
  if(saveLibrary(items,order))library('Enigma salvato')
 }
}

function exportLibrary(){
 const file={format:'Indizio4',version:1,items:custom,slots}
 const blob=new Blob([JSON.stringify(file)],{type:'application/json'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download='Indizio4-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.json'
 document.body.append(link)
 link.click()
 link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 $('#warning').textContent='Esportazione avviata · '+custom.length+' enigmi personali e 3 manche. Cerca il file nei download.'
}
function parseLibrary(text){
 const data=JSON.parse(text.replace(/^\uFEFF/,''))
 if(data?.format!=='Indizio4'||data.version!==1)throw Error()
 const {items,slots}=data
 if(!Array.isArray(items)||!Array.isArray(slots)||slots.length!==3)throw Error()
 const seen=new Set()
 for(const row of items){
  if(!Array.isArray(row)||row.length!==5||row.some((v,i)=>typeof v!=='string'||!v.trim()||v.length>(i?120:70)||/[\r\n\0]/.test(v)))throw Error()
  const key=norm(row[0])
  if(!key||row[0].includes('/')||seen.has(key))throw Error()
  seen.add(key)
 }
 const assigned=slots.filter(i=>i!==-1)
 if(assigned.some(i=>!Number.isInteger(i)||i<0||i>=items.length)||new Set(assigned).size!==assigned.length)throw Error()
 return {items,slots}
}
async function readLibrary(input){
 const file=input.files[0]
 if(!file)return
 input.value=''
 let data
 try{
  if(file.size>16*1024*1024)throw Error()
  data=parseLibrary(await file.text())
 }catch{
  if(input.isConnected)$('#warning').textContent='File non valido. Scegli un file JSON esportato da Indizio 4. Nessuna modifica effettuata.'
  return
 }
 if(!input.isConnected||!modal.open)return
 const {items,slots:order}=data
 const list=order.map((i,r)=>'<div><strong>Manche '+(r+1)+'</strong> · '+(i<0?'Di serie · casuale':esc(items[i][0]))+'</div>').join('')
 const keys=new Set(items.map(row=>norm(row[0])))
 const extras=custom.filter(row=>!keys.has(norm(row[0])))
 const conflicts=custom.length-extras.length
 pop('<h2>Importa archivio</h2><p>'+items.length+' enigmi personali · 3 manche</p><div class="summary">'+list+'</div>'+
 (custom.length?'<p class="note">Verranno caricate le manche del file. Puoi unire gli archivi o sostituire tutti i '+custom.length+' enigmi locali.</p>'+(conflicts?'<p class="note">Per le '+conflicts+' soluzioni già presenti, unendo gli archivi verranno usati gli indizi del file.</p>':''):'')+
 '<div id="warning" role="alert"></div><button class="cta" id="acceptFile">'+(custom.length?'Unisci archivi':'Importa')+'</button>'+
 (custom.length?'<br><button class="ghost" id="replaceFile">Sostituisci tutto</button>':'')+'<br><button class="small" onclick="library()">Annulla</button>')
 const apply=rows=>{if(saveLibrary(rows,order))library('Importazione completata · '+rows.length+' enigmi e 3 manche')}
 $('#acceptFile').onclick=()=>apply(items.concat(extras))
 if(custom.length)$('#replaceFile').onclick=()=>{
  pop('<h2>Sostituire tutto?</h2><p>Gli enigmi e le manche presenti su questo dispositivo saranno sostituiti dal contenuto del file.</p><div id="warning"></div><button class="cta" id="replaceConfirm">Sostituisci tutto</button><br><button class="small" onclick="library()">Annulla</button>')
  $('#replaceConfirm').onclick=()=>apply(items)
 }
}
