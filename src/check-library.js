const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
let app=process.argv[2],b=app?await chromium.connectOverCDP('http://127.0.0.1:19481'):await chromium.launch({channel:'msedge'}),p=app?b.contexts()[0].pages()[0]:await b.newPage({viewport:{width:375,height:812}})
p.setDefaultTimeout(3000)
if(!app)await p.goto(require('url').pathToFileURL(require('path').resolve('../sito/index.html')).href)
await p.waitForSelector('.library')
assert.equal(await p.evaluate(()=>custom.length),0)
for(let n=1;n<=3;n++){
 await p.click('.library');await p.click('dialog .cta')
 for(let j=0;j<5;j++)await p.locator('#editor input').nth(j).fill(j?'Indizio '+j:'Prova '+n)
 await p.click('#editor .cta');await p.click('dialog .ghost')
 await p.reload();await p.waitForSelector('.library')
 assert.equal(await p.evaluate(()=>custom.length),n)
 await p.click('main .cta');await p.click('.begin')
 assert.match(await p.evaluate(()=>solution()),/^Prova/)
 if(n===3)for(let i=0;i<3;i++){
  assert.match(await p.evaluate(()=>solution()),/^Prova/)
  await p.click('.roster button');await p.click('.confirm');await p.click('main .cta')
 }
 await p.reload()
}
await p.click('.library');await p.click('.items div button:first-child');await p.fill('#editor input','Modifica');await p.click('#editor .cta')
assert.equal(await p.evaluate(()=>custom[0][0]),'Modifica')
for(let i=0;i<3;i++){await p.click('.items .small');await p.click('#remove')}
await p.evaluate(()=>localStorage.removeItem(storageKey))
console.log('OK',p.url())
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
