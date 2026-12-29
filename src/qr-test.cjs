const {chromium}=require('playwright-core'),assert=require('node:assert'),png=require('pngjs').PNG,decode=require('jsqr')
;(async()=>{
let app=await chromium.connectOverCDP('http://127.0.0.1:19481'),p=app.contexts()[0].pages()[0]
p.setDefaultTimeout(5000)
p.on('pageerror',e=>console.log(e))
await p.click('.invite')
const online=process.argv[2]==='online'
await p.click(online?'#online':'#local')
await p.waitForSelector('#qr svg,dialog h2:text("Sala non disponibile")',{timeout:200000})
if(!await p.locator('#qr svg').count())throw Error(await p.innerText('dialog'))
await p.waitForTimeout(online?500:300)
let img=png.sync.read(await p.locator('#qr svg').screenshot())
const url=decode(img.data,img.width,img.height).data
assert.equal(url,await p.evaluate(()=>room))
let b=await chromium.launch({channel:'msedge'}),phones=[]
for(let i=0;i<4;i++){
 let t=await b.newPage({viewport:{width:375,height:740}})
 t.setDefaultTimeout(12000);t.on('pageerror',e=>console.log(e))
 let res;for(let attempt=0;attempt<8;attempt++){try{res=await t.goto(url);if(res.ok())break;console.log(res.status())}catch(e){console.log(e.message.split(" at ")[0])}await t.waitForTimeout(4500)}if(!res)throw Error(new URL(url).hostname);console.log(res.status());if(!res.ok())throw Error((await t.innerText('body')).slice(0,200));await t.waitForFunction(()=>state?.players)
 await t.fill('input','Test '+i);await t.click('form button')
 await t.waitForSelector('#game h2')
 phones.push(t)
}
console.log('4 joined')
await p.click('#ready');await p.click('.begin')
let t=phones[0];await t.waitForSelector('#buzz');await t.reload();await t.waitForSelector('#buzz')
assert.equal(await t.locator('article').count(),1)
assert.equal(await t.evaluate(()=>state.solution),'')
await p.click('.actions .cta');await t.waitForFunction(()=>state.clues.length===2)
await Promise.all(phones.map(x=>x.evaluate(()=>buzz())))
await p.waitForSelector('.reset')
assert.equal(await p.locator('.roster button:enabled').count(),1)
await p.click('.reset')
for(let i=0;i<3;i++){
 const stamp=await p.evaluate(()=>epoch);console.log('round',i,stamp);await phones[i].waitForFunction(v=>state.caller===-1&&state.phase==='play'&&state.epoch===v,stamp)
 await phones[i].click('#buzz')
 await p.waitForSelector('.reset')
 assert.equal(await p.evaluate(()=>caller),i)
 await p.click('.roster button:enabled');await p.click('.confirm');await p.click('main .cta')
 await t.waitForFunction(()=>state.phase==='end'||state.phase==='play'&&state.winners.length>0)
 assert.equal(await t.locator('#buzz').count(),0)
}
await phones[3].waitForFunction(()=>state.phase==='end')
console.log(await phones[3].innerText('main'))
await p.click('main .cta');await p.click('.invite');await p.click('button[onclick="stopRoom()"]')
await b.close();await app.close()
})().catch(e=>{console.error(e);process.exit(1)})


