import sharp from 'sharp'
import fs from 'node:fs'
async function pair(before, after, out, labelA='BEFORE 3.27 MB GLB', labelB='AFTER 2.33 MB GLB') {
  const a = sharp(before); const b = sharp(after)
  const ma = await a.metadata(); const mb = await b.metadata()
  const h = Math.min(ma.height, mb.height); const w = Math.min(ma.width, mb.width)
  const A = await sharp(before).resize(w,h,{fit:'cover'}).toBuffer()
  const B = await sharp(after).resize(w,h,{fit:'cover'}).toBuffer()
  const label = (text) => Buffer.from(`<svg width="${w}" height="46"><rect width="100%" height="100%" fill="rgba(6,7,8,.72)"/><text x="18" y="30" fill="#EDEAE3" font-family="Arial, sans-serif" font-size="16" letter-spacing="2">${text}</text></svg>`)
  const canvas = sharp({create:{width:w*2+2,height:h,channels:3,background:'#060708'}})
  await canvas.composite([
    {input:A,left:0,top:0},{input:await sharp(label(labelA)).png().toBuffer(),left:0,top:0},
    {input:B,left:w+2,top:0},{input:await sharp(label(labelB)).png().toBuffer(),left:w+2,top:0},
  ]).png().toFile(out)
  console.log(out, w*2+2, h)
}
await pair('qa-shots/final-hero-1440.png','qa-shots/perf-hero2-1440.png','qa-shots/compression-before-after-desktop.png')
await pair('qa-shots/final-hero-390.png','qa-shots/perf-hero2-390.png','qa-shots/compression-before-after-mobile.png','BEFORE 3.27 MB','AFTER POSTER + LOD')
