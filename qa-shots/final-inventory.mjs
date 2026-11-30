import fs from 'node:fs'
import zlib from 'node:zlib'
import sharp from 'sharp'

const models = [
  ['Car full','public/models/car/supercar.glb','C:/Users/Mathesh/AppData/Local/Temp/opencode/novaris-assets/car-orig.glb'],
  ['Car compact','public/models/car/supercar-1024.glb','C:/Users/Mathesh/AppData/Local/Temp/opencode/novaris-assets/car-orig.glb'],
  ['Bike full','public/models/bike/superbike.glb','C:/Users/Mathesh/AppData/Local/Temp/opencode/novaris-assets/bike-orig.glb'],
  ['Bike compact','public/models/bike/superbike-1024.glb','C:/Users/Mathesh/AppData/Local/Temp/opencode/novaris-assets/bike-orig.glb'],
]
let out = '# NOVARIS asset inventory\n\n## GLB geometry\n\n| Asset | File | Size | Triangles | Vertices | Textures |\n|---|---|---:|---:|---:|---:|\n'
for (const [label,file,orig] of models) {
  const buf=fs.readFileSync(file); const jl=buf.readUInt32LE(12); const json=JSON.parse(buf.subarray(20,20+jl).toString('utf8'))
  let tris=0,verts=0
  for(const m of json.meshes??[]) for(const p of m.primitives){const idx=p.indices!=null?json.accessors[p.indices].count:json.accessors[p.attributes.POSITION].count;tris+=idx/3;verts+=json.accessors[p.attributes.POSITION].count}
  out+=`| ${label} | ${file.split('/').pop()} | ${(buf.length/1048576).toFixed(2)} MB | ${Math.round(tris).toLocaleString()} | ${verts.toLocaleString()} | ${json.images?.length??0} |\n`
  const ob=fs.readFileSync(orig); const ojl=ob.readUInt32LE(12); const oj=JSON.parse(ob.subarray(20,20+ojl).toString('utf8'))
  let ot=0; for(const m of oj.meshes??[]) for(const p of m.primitives){const idx=p.indices!=null?oj.accessors[p.indices].count:oj.accessors[p.attributes.POSITION].count;ot+=idx/3}
  console.log(label, 'before', (ob.length/1048576).toFixed(2)+'MB', Math.round(ot), 'after', (buf.length/1048576).toFixed(2)+'MB', Math.round(tris), 'saved', (100-buf.length/ob.length*100).toFixed(0)+'%')
}
for (const [label,file] of [['Car','public/models/car/supercar.glb'],['Bike','public/models/bike/superbike.glb']]) {
  const buf=fs.readFileSync(file); const jl=buf.readUInt32LE(12); const json=JSON.parse(buf.subarray(20,20+jl).toString('utf8')); const bin=20+jl+8
  out+=`\n## ${label} textures (${json.images.length})\n\n| # | Dimensions | Format | Size |\n|---|---|---|---:|\n`
  let total=0
  for (let i=0;i<json.images.length;i++) {
    const img=json.images[i]; const bv=json.bufferViews[img.bufferView]; const bytes=buf.subarray(bin+(bv.byteOffset??0),bin+(bv.byteOffset??0)+bv.byteLength)
    let d='?'; try{const m=await sharp(bytes).metadata();d=`${m.width}×${m.height}`}catch{}
    total+=bv.byteLength
    out+=`| ${i} | ${d} | ${img.mimeType.replace('image/','')} | ${(bv.byteLength/1024).toFixed(1)} KB |\n`
  }
  out+=`| | | **total** | **${(total/1024).toFixed(1)} KB** |\n`
}
out+='\n## JS, CSS, fonts, decoder\n\n| File | Raw | Gzip |\n|---|---:|---:|\n'
for (const f of fs.readdirSync('dist/assets')) {
  const b=fs.readFileSync('dist/assets/'+f)
  out+=`| ${f} | ${(b.length/1024).toFixed(1)} KB | ${(zlib.gzipSync(b).length/1024).toFixed(1)} KB |\n`
}
for (const f of fs.readdirSync('public/fonts')) { const b=fs.readFileSync('public/fonts/'+f); out+=`| fonts/${f} | ${(b.length/1024).toFixed(1)} KB | — |\n` }
for (const f of fs.readdirSync('public/draco')) { const b=fs.readFileSync('public/draco/'+f); out+=`| draco/${f} | ${(b.length/1024).toFixed(1)} KB | — |\n` }
fs.writeFileSync('qa-shots/asset-inventory.md',out)
console.log('\nwrote qa-shots/asset-inventory.md')
