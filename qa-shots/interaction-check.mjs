import puppeteer from 'puppeteer-core'
import sharp from 'sharp'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:180000, args:['--no-sandbox','--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true})
const errors=[]; const glbs=[]; const warnings=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{ if(m.type()==='error') errors.push(m.text().slice(0,160)); if(m.type()==='warning') warnings.push(m.text().slice(0,160)) })
page.on('requestfinished',r=>{const u=r.url(); if(u.endsWith('.glb')) glbs.push(u.split('/').pop())})
await page.goto('http://localhost:4173/',{waitUntil:'domcontentloaded'})
await new Promise(r=>setTimeout(r,900))
await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
await new Promise(r=>setTimeout(r,600))
await new Promise(r=>setTimeout(r,1800))
console.log('hero canvas on mobile:', await page.evaluate(()=>!!document.querySelector('.hero__viewer canvas')))
console.log('glb after hero:', [...new Set(glbs)])
// scroll to car stage
await page.evaluate(()=>{const el=document.querySelector('#automobile .stage');const r=el.getBoundingClientRect();const top=r.top+window.scrollY;if(window.__lenis?.scrollTo)window.__lenis.scrollTo(top+(r.height-innerHeight)*0.15,{immediate:true});else window.scrollTo(0,top)})
await page.waitForFunction(()=>document.querySelector('#automobile .stage .model-viewer')?.dataset.loaded==='true',{timeout:120000})
await new Promise(r=>setTimeout(r,1500))
console.log('stage canvas:', await page.evaluate(()=>!!document.querySelector('#automobile .stage canvas')))
console.log('glb after stage:', [...new Set(glbs)])
const shot = async () => sharp(await page.screenshot({optimizeForSpeed:true})).extract({left:0,top:200,width:390,height:480}).raw().toBuffer()
const before = await shot()
// drag
await page.mouse.move(300,450); await page.mouse.down(); 
for (const x of [280,250,220,190,160]) { await page.mouse.move(x,450,{steps:4}); await new Promise(r=>setTimeout(r,40)) }
await page.mouse.up()
await new Promise(r=>setTimeout(r,1200))
const afterDrag = await shot()
let diff=0; for(let i=0;i<before.length;i++) diff+=Math.abs(before[i]-afterDrag[i]); console.log('drag pixel diff', (diff/before.length).toFixed(2))
// preset
const pressedBefore = await page.evaluate(()=>[...document.querySelectorAll('#automobile .stage .stage__preset')].map(b=>[b.textContent.trim(),b.getAttribute('aria-pressed')]))
await page.evaluate(()=>{const b=[...document.querySelectorAll('#automobile .stage .stage__preset')].find(e=>e.textContent.trim().toLowerCase()==='side');b?.click()})
await new Promise(r=>setTimeout(r,2000))
const pressedAfter = await page.evaluate(()=>[...document.querySelectorAll('#automobile .stage .stage__preset')].map(b=>[b.textContent.trim(),b.getAttribute('aria-pressed')]))
const afterSide = await shot(); diff=0; for(let i=0;i<afterSide.length;i++) diff+=Math.abs(afterSide[i]-afterDrag[i]); console.log('preset pixel diff', (diff/afterSide.length).toFixed(2))
console.log('presets before', JSON.stringify(pressedBefore)); console.log('presets after', JSON.stringify(pressedAfter))
// zoom
await page.evaluate(()=>document.querySelector('#automobile .stage button[aria-label="Zoom in"]')?.click())
await new Promise(r=>setTimeout(r,1400))
const afterZoom = await shot(); diff=0; for(let i=0;i<afterZoom.length;i++) diff+=Math.abs(afterZoom[i]-afterSide[i]); console.log('zoom pixel diff', (diff/afterZoom.length).toFixed(2))
// console + horizontal overflow
console.log('overflow', await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth))
console.log('errors', errors.length?errors:'none')
console.log('warnings', warnings.length?warnings:'none')
await page.screenshot({path:'qa-shots/interaction-mobile.png',optimizeForSpeed:true})
await browser.close()
