import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})

// reduced motion
for (const [w,h,tag] of [[1440,900,'1440'],[390,844,'390']]) {
  const page = await browser.newPage()
  await page.setViewport({ width:w, height:h, deviceScaleFactor:1 })
  await page.emulateMediaFeatures([{ name:'prefers-reduced-motion', value:'reduce' }])
  const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
  await page.goto('http://localhost:5173/',{waitUntil:'networkidle0'})
  await new Promise(r=>setTimeout(r,1000))
  await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
  await new Promise(r=>setTimeout(r,500))
  const info = await page.evaluate(()=>{
    const statics=[...document.querySelectorAll('.stage--static')]
    const hidden=[...document.querySelectorAll('h1,h2,h3,p,a,button')].filter(el=>{const cs=getComputedStyle(el);const r=el.getBoundingClientRect();return (cs.opacity==='0'||cs.visibility==='hidden'||r.height===0)&&el.textContent.trim().length>3}).map(el=>el.tagName+':'+el.textContent.trim().slice(0,30))
    return { statics: statics.map(el=>({h:Math.round(el.getBoundingClientRect().height)})), hidden: hidden.slice(0,6), overflow: document.documentElement.scrollWidth-window.innerWidth, height: document.documentElement.scrollHeight }
  })
  await page.screenshot({path:`qa-shots/reduced-${tag}.png`})
  console.log('reduced',tag,JSON.stringify(info),'errors',errors.length?errors:'none')
  await page.close()
}

// no JS
{
  const page = await browser.newPage()
  await page.setJavaScriptEnabled(false)
  await page.setViewport({width:390,height:844})
  await page.goto('http://localhost:5173/',{waitUntil:'load'})
  const txt = await page.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,200))
  const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)
  await page.screenshot({path:'qa-shots/nojs-390.png'})
  console.log('nojs:',JSON.stringify(txt),'overflow',overflow)
  await page.close()
}

// touch controls at 390
{
  const page = await browser.newPage()
  await page.setViewport({ width:390, height:844, deviceScaleFactor:1, isMobile:true, hasTouch:true })
  const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
  await page.goto('http://localhost:5173/',{waitUntil:'networkidle0'})
  await new Promise(r=>setTimeout(r,900))
  await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
  await new Promise(r=>setTimeout(r,500))
  await page.evaluate(()=>document.querySelector('.stage').scrollIntoView({block:'center'}))
  await new Promise(r=>setTimeout(r,600))
  const res = await page.evaluate(()=>{
    const sticky=document.querySelector('.stage__sticky')
    const r=sticky.getBoundingClientRect()
    const opts={bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:r.left+r.width*0.7,clientY:r.top+r.height*0.5,button:0}
    sticky.dispatchEvent(new PointerEvent('pointerdown',opts))
    const draggingDuring=sticky.classList.contains('is-dragging')
    sticky.dispatchEvent(new PointerEvent('pointermove',{...opts,clientX:r.left+r.width*0.3}))
    sticky.dispatchEvent(new PointerEvent('pointerup',{...opts,clientX:r.left+r.width*0.3}))
    const draggingAfter=sticky.classList.contains('is-dragging')
    return { draggingDuring, draggingAfter }
  })
  // tap a preset and zoom
  const preset = await page.evaluate(()=>{
    const b=[...document.querySelectorAll('.stage__preset')].find(x=>x.textContent.trim().toLowerCase()==='side')
    b?.click(); return b?.getAttribute('aria-pressed')
  })
  await new Promise(r=>setTimeout(r,400))
  const presetAfter = await page.evaluate(()=>[...document.querySelectorAll('.stage__preset')].find(x=>x.textContent.trim().toLowerCase()==='side')?.getAttribute('aria-pressed'))
  await page.evaluate(()=>document.querySelector('.stage__zoom button[aria-label="Zoom in"]')?.click())
  await new Promise(r=>setTimeout(r,600))
  const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)
  await page.screenshot({path:'qa-shots/touch-390.png'})
  console.log('touch:',JSON.stringify(res),'preset',preset,presetAfter,'overflow',overflow,'errors',errors.length?errors:'none')
  await page.close()
}
await browser.close()
