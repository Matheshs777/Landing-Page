import fs from 'node:fs'
import path from 'node:path'

const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'))
const rewrite = config.rewrites[0]
const rewriteRe = new RegExp(`^${rewrite.source}$`)

const files = []
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else files.push('/' + path.relative('dist', full).replaceAll('\\', '/'))
  }
}
walk('dist')

const rewrittenFiles = files.filter((file) => rewriteRe.test(file))
const routes = ['/', '/privacy', '/cookies', '/credits', '/error', '/missing-page']
const routeMatches = Object.fromEntries(routes.map((route) => [route, rewriteRe.test(route)]))
const headerMatches = config.headers.map((header) => ({
  source: header.source,
  samples: ['/assets/index-abc.js', '/models/car/supercar-v2.glb'].filter((sample) =>
    new RegExp(`^${header.source}$`).test(sample),
  ),
}))

console.log(
  JSON.stringify(
    {
      rewriteDestination: rewrite.destination,
      routeMatches,
      staticFilesChecked: files.length,
      rewrittenFiles,
      headerMatches,
    },
    null,
    1,
  ),
)
