import sharp from 'sharp'
async function pair(before, after, out, labelA, labelB) {
  const ma=await sharp(before).metadata(); const h=ma.height, w=ma.width
  const A=await sharp(before).toBuffer(); const B=await sharp(after).resize(w,h,{fit:'cover'}).toBuffer()
  const label=(t)=>`<svg width="${w}" height="40"><rect width="100%" height="100%" fill="rgba(6,7,8,.78)"/><text x="14" y="26" fill="#EDEAE3" font-family="Arial, sans-serif" font-size="14" letter-spacing="1.5">${t}</text></svg>`
  await sharp({create:{width:w*2+2,height:h,channels:3,background:'#060708'}}).composite([
    {input:A,left:0,top:0},{input:await sharp(Buffer.from(label(labelA))).png().toBuffer(),left:0,top:0},
    {input:B,left:w+2,top:0},{input:await sharp(Buffer.from(label(labelB))).png().toBuffer(),left:w+2,top:0},
  ]).png().toFile(out)
}
await pair('qa-shots/final-hero-390.png','qa-shots/final-mobile-hero-poster.png','qa-shots/compression-before-after-mobile.png','BEFORE — LIVE 3.27 MB GLB','AFTER — POSTER, 0 BYTES OF 3D')
console.log('done')
