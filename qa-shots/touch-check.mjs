import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width:390, height:844, deviceScaleFactor:1, isMobile:true, hasTouch:true })
const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
await page.goto('http://localhost:5173/',{waitUntil:'networkidle0'})
await new Promise(r=>setTimeout(r,900))
await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
await new Promise(r=>setTimeout(r,500))
await page.evaluate(()=>document.querySelector('.stage').scrollIntoView({block:'center'}))
await new Promise(r=>setTimeout(r,1800))
const rect = await page.evaluate(()=>{const r=document.querySelector('.stage__sticky').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})
const cx=rect.x+rect.w*0.7, cy=rect.y+rect.h*0.55
try {
  await page.touchscreen.touchStart(cx,cy)
  await new Promise(r=>setTimeout(r,120))
  const during = await page.evaluate(()=>document.querySelector('.stage__sticky').classList.contains('is-dragging'))
  await page.touchscreen.touchMove(rect.x+rect.w*0.35,cy)
  await new Promise(r=>setTimeout(r,120))
  await page.touchscreen.touchEnd()
  await new Promise(r=>setTimeout(r,300))
  const after = await page.evaluate(()=>document.querySelector('.stage__sticky').classList.contains('is-dragging'))
  console.log('touch drag during/after:',during,after)
} catch(e){ console.log('touch error',e.message) }
// preset after settle
await page.evaluate(()=>{[...document.querySelectorAll('.stage__preset')].find(x=>x.textContent.trim().toLowerCase()==='side')?.click()})
await new Promise(r=>setTimeout(r,700))
const preset = await page.evaluate(()=>({pressed:[...document.querySelectorAll('.stage__preset')].map(x=>x.textContent.trim()+':'+x.getAttribute('aria-pressed')), index:document.querySelector('.stage__id-chapter')?.textContent.trim()}))
console.log('preset:',JSON.stringify(preset))
await page.evaluate(()=>document.querySelector('.stage__zoom button[aria-label="Zoom in"]')?.click())
await new Promise(r=>setTimeout(r,500))
const zoom = await page.evaluate(()=>document.querySelector('.stage__zoom button[aria-label="Zoom in"]')!==null)
console.log('zoom button present:',zoom,'overflow',await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth),'errors',errors.length?errors:'none')
await page.screenshot({path:'qa-shots/touch-390b.png'})
await browser.close()
