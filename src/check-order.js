const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
let app=process.argv[2],b=app?await chromium.connectOverCDP('http://127.0.0.1:19481'):await chromium.launch({channel:'msedge'}),p=app?b.contexts()[0].pages()[0]:await b.newPage({viewport:{width:375,height:812}})
p.setDefaultTimeout(3000)
if(!app)await p.goto(require('url').pathToFileURL(require('path').resolve('../sito/index.html')).href)
await p.reload();await p.waitForSelector('.library')
assert.equal(await p.evaluate(()=>custom.length),0)
await p.click('.library')
for(let n=1;n<=4;n++){
 await p.click('dialog .cta')
 for(let j=0;j<5;j++)await p.locator('#editor input').nth(j).fill(j?'Indizio '+j:'Prova '+n)
 await p.click('#editor .cta')
}
await p.locator('.items select').nth(3).selectOption('0')
assert.deepEqual(await p.evaluate(()=>slots),[3,1,2])
await p.reload();await p.click('main .cta')
assert(!(await p.innerText('dialog')).includes('Prova'))
await p.click('dialog .ghost')
await p.locator('.schedule select').nth(1).selectOption('2')
assert.deepEqual(await p.evaluate(()=>slots),[3,2,1])
await p.screenshot({path:app?'win-plan.png':'mobile-plan.png'})
await p.click('.begin')
for(let i=0;i<3;i++){
 assert.equal(await p.evaluate(()=>solution()),'Prova '+(4-i))
 assert.equal(await p.locator('#peek').count(),0)
 await p.click('.roster button');await p.click('.confirm');await p.click('main .cta')
}
await p.reload();await p.click('.library')
for(let i=0;i<4;i++){await p.click('.items .small');await p.click('#remove')}
assert.deepEqual(await p.evaluate(()=>slots),[-1,-1,-1])
await p.evaluate(()=>localStorage.removeItem(storageKey))
console.log('OK',p.url())
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})