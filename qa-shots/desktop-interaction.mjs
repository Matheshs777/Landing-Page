import puppeteer from 'puppeteer-core'
import sharp from 'sharp'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:180000, args:['--no-sandbox','--disable-dev-shm-usage'] })
const page=await browser.newPage()
await page.setViewport({width:1440,height:900,deviceScaleFactor:1})
const errors=[],warnings=[],glbs=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160));if(m.type()==='warning')warnings.push(m.text().slice(0,160))})
page.on('requestfinished',r=>{const u=r.url();if(u.endsWith('.glb'))glbs.push(u.split('/').pop())})
await page.goto('http://localhost:4173/',{waitUntil:'domcontentloaded'})
await new Promise(r=>setTimeout(r,900))
await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
await new Promise(r=>setTimeout(r,600))
await page.waitForFunction(()=>document.querySelector('.hero__viewer')?.dataset.loaded==='true',{timeout:120000})
console.log('hero full glb loaded', [...new Set(glbs)])
const go=async(sel,f)=>{await page.evaluate((s,fr)=>{const el=document.querySelector(s);const r=el.getBoundingClientRect();const top=r.top+window.scrollY;const t=fr==null?top:top+(r.height-innerHeight)*fr;if(window.__lenis?.scrollTo)window.__lenis.scrollTo(t,{immediate:true});else window.scrollTo(0,t)},sel,f);await new Promise(r=>setTimeout(r,900))}
const wait=async(sel)=>{await page.waitForFunction(s=>document.querySelector(s+' .model-viewer')?.dataset.loaded==='true',{timeout:120000},sel);await new Promise(r=>setTimeout(r,1800))}
const shot=async()=>sharp(await page.screenshot({optimizeForSpeed:true})).extract({left:400,top:150,width:800,height:550}).raw().toBuffer()
const diff=(a,b)=>{let d=0;for(let i=0;i<a.length;i++)d+=Math.abs(a[i]-b[i]);return (d/a.length).toFixed(2)}

await go('#automobile .stage',0.12); await wait('#automobile .stage')
let a=await shot()
await page.mouse.move(900,500); await page.mouse.down(); for(const x of [850,800,750,700,650]){await page.mouse.move(x,500,{steps:4});await new Promise(r=>setTimeout(r,35))} await page.mouse.up(); await new Promise(r=>setTimeout(r,1200))
let b=await shot(); console.log('car drag diff',diff(a,b))
await page.evaluate(()=>{const el=[...document.querySelectorAll('#automobile .stage .stage__preset')].find(e=>e.textContent.trim().toLowerCase()==='rear');el?.click()}); await new Promise(r=>setTimeout(r,2000))
let c=await shot(); console.log('car rear preset diff',diff(b,c))

await go('#superbike .stage',0.15); await wait('#superbike .stage')
a=await shot()
await page.mouse.move(900,500); await page.mouse.down(); for(const x of [850,800,750,700,650]){await page.mouse.move(x,500,{steps:4});await new Promise(r=>setTimeout(r,35))} await page.mouse.up(); await new Promise(r=>setTimeout(r,1200))
b=await shot(); console.log('bike drag diff',diff(a,b))
await page.evaluate(()=>{const el=[...document.querySelectorAll('#superbike .stage .stage__preset')].find(e=>e.textContent.trim().toLowerCase()==='front');el?.click()}); await new Promise(r=>setTimeout(r,2000))
c=await shot(); console.log('bike front preset diff',diff(b,c))
console.log('glbs', [...new Set(glbs)])
console.log('canvases before cleanup', await page.evaluate(()=>document.querySelectorAll('canvas').length))
await go('#gallery',null); await new Promise(r=>setTimeout(r,2500))
console.log('canvases after scrolling away', await page.evaluate(()=>document.querySelectorAll('canvas').length))
console.log('errors',errors.length?errors:'none')
console.log('warnings',warnings.length?warnings:'none')
await browser.close()
