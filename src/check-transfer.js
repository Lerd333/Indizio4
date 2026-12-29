const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve('../sito/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const a=await b.newPage(),p=await b.newPage({viewport:{width:375,height:812}})
 for(const page of [a,p]){page.setDefaultTimeout(4000);page.on('pageerror',console.error);await page.goto(url);await page.click('.library')}
 const items=['Luna','Mare','Città','Sole'].map((name,i)=>[name,'Quando '+i,'Dove '+i,'<come>','Perché?'])
 const slots=[3,0,2]
 await a.evaluate(({items,slots})=>{saveLibrary(items,slots);library()},{items,slots})
 const dl=a.waitForEvent('download')
 await a.click('#exportFile')
 const path=await (await dl).path()
 await p.setInputFiles('#archive',path)
 await p.click('#acceptFile')
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>({items:custom,slots})),{items,slots})
 await p.click('.library')
 await p.setInputFiles('#archive',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'Indizio4',version:1,items,slots:[0,0,9]}))})
 await p.waitForFunction(()=>document.querySelector('#warning').textContent.includes('non valido'))
 assert.deepEqual(await p.evaluate(()=>slots),slots)
 await p.evaluate(()=>{saveLibrary([['Altro','A','B','C','D']],[-1,-1,0]);library()})
 await p.setInputFiles('#archive',path);await p.click('#acceptFile')
 assert.equal(await p.evaluate(()=>custom.length),5)
 await p.setInputFiles('#archive',path);await p.click('#replaceFile');await p.click('#replaceConfirm')
 assert.equal(await p.evaluate(()=>custom.length),4)
 await p.reload();await p.click('main .cta');await p.click('.begin')
 for(const i of slots){
  assert.equal(await p.evaluate(()=>solution()),items[i][0])
  await p.click('.roster button');await p.click('.confirm');await p.click('main .cta')
 }
 console.log('OK export, import, persistence, invalid archive, merge, replace, play')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
