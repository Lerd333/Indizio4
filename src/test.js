const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
let app=process.argv[2],b=app?await chromium.connectOverCDP('http://127.0.0.1:19481'):await chromium.launch({channel:'msedge'}),p=app?b.contexts()[0].pages()[0]:await b.newPage({viewport:{width:1250,height:760}})
p.setDefaultTimeout(2800)
if(!app)await p.goto(require('url').pathToFileURL(require('path').resolve('../sito/index.html')).href)
await p.waitForSelector('.card');await p.screenshot({path:app?'desktop.png':'web.png'})
if(!app)await p.setViewportSize({width:375,height:812})
await p.locator('.card').first().click();await p.fill('input','Marco');await p.press('input','Enter')
await p.click('.cta');await p.click('.begin')
for(let i=0;i<3;i++){


assert.equal(await p.getByRole('button',{name:'Cambia enigma'}).count(),0)
assert.equal(await p.locator('main input').count(),0)
assert.equal(await p.locator('.roster button').count(),4-i)
assert.equal(await p.locator('.live,.roster svg,.pass,.award').count(),0)
await p.click('.actions .cta')
assert.equal(await p.locator('#peek').count(),0)
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
if(i===0)await p.screenshot({path:app?'voice-win.png':'voice-mobile.png'})
await p.locator('.roster button').first().click()
await p.click('dialog .small')
await p.locator('.roster button').last().click()
await p.click('.confirm')
await p.click('main .cta')
}
console.log(await p.innerText('main'));assert.equal(await p.locator('main .row').count(),4)
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
