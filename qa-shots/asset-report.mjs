import fs from 'node:fs'
import sharp from 'sharp'

for (const [label, file] of [['car','public/models/car/supercar.glb'],['bike','public/models/bike/superbike.glb']]) {
  const buf = fs.readFileSync(file)
  const jsonLen = buf.readUInt32LE(12)
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'))
  const binStart = 20 + jsonLen + 8
  let tris = 0, verts = 0
  for (const mesh of json.meshes ?? []) {
    for (const p of mesh.primitives) {
      const idx = p.indices != null ? json.accessors[p.indices].count : json.accessors[p.attributes.POSITION].count
      tris += idx / 3
      verts += json.accessors[p.attributes.POSITION].count
    }
  }
  const images = []
  for (const img of json.images ?? []) {
    const bv = json.bufferViews[img.bufferView]
    const bytes = buf.subarray(binStart + (bv.byteOffset ?? 0), binStart + (bv.byteOffset ?? 0) + bv.byteLength)
    let dims = '?'
    try { const m = await sharp(bytes).metadata(); dims = `${m.width}x${m.height}` } catch {}
    images.push({ mime: img.mimeType, kb: +(bv.byteLength/1024).toFixed(1), dims })
  }
  console.log(`\n${label.toUpperCase()}  file ${(buf.length/1024/1024).toFixed(2)} MB  triangles ${tris.toLocaleString()}  vertices ${verts.toLocaleString()}  meshes ${json.meshes.length}  materials ${json.materials?.length ?? 0}  textures ${images.length}`)
  const seen = new Map()
  for (const im of images) seen.set(im.dims + im.mime, (seen.get(im.dims + im.mime) ?? 0) + 1)
  console.log([...seen].map(([k,v]) => `${v}x ${k}`).join('  '))
  console.log('largest:', images.sort((a,b)=>b.kb-a.kb).slice(0,8).map(i=>`${i.dims} ${i.kb}KB`).join(' | '))
  console.log('texture total KB', images.reduce((a,b)=>a+b.kb,0).toFixed(1))
}
