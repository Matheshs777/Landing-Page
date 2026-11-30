import fs from 'node:fs'
import sharp from 'sharp'
const dir = 'C:/Users/Mathesh/AppData/Local/Temp/opencode/novaris-assets'
for (const f of fs.readdirSync(dir).filter(f=>f.endsWith('.glb'))) {
  const buf = fs.readFileSync(dir+'/'+f)
  const jsonLen = buf.readUInt32LE(12)
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'))
  const binStart = 20 + jsonLen + 8
  let tris = 0
  for (const mesh of json.meshes ?? []) for (const p of mesh.primitives) {
    const idx = p.indices != null ? json.accessors[p.indices].count : json.accessors[p.attributes.POSITION].count
    tris += idx / 3
  }
  let tex = 0
  const dims = new Map()
  for (const img of json.images ?? []) {
    const bv = json.bufferViews[img.bufferView]
    tex += bv.byteLength
    const bytes = buf.subarray(binStart+(bv.byteOffset??0), binStart+(bv.byteOffset??0)+bv.byteLength)
    let d='?'; try { const m=await sharp(bytes).metadata(); d=`${m.width}x${m.height}` } catch {}
    dims.set(d,(dims.get(d)??0)+1)
  }
  console.log(f.padEnd(30), `${(buf.length/1048576).toFixed(2)}MB`, 'tris', Math.round(tris).toLocaleString(), 'tex', (tex/1024).toFixed(0)+'KB', [...dims].map(([k,v])=>v+'x'+k).join(' '))
}
