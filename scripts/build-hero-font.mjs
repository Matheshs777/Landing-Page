import fs from 'node:fs'
import subsetFont from 'subset-font'

/**
 * Build the tiny Bodoni subset used by the pre-React hero headline in
 * index.html. Keeping the glyph set to the actual headline lets the LCP text
 * paint with the correct face immediately, without waiting for the full font.
 *
 * Re-run with `npm run build:hero-font` after changing the hero copy.
 */
const source = 'public/fonts/bodoni-moda-latin-400.woff2'
const output = 'public/fonts/bodoni-hero.woff2'
const html = fs.readFileSync('index.html', 'utf8')
const headline = html
  .match(/<h1 class="hero__title">([\s\S]*?)<\/h1>/)?.[1]
  ?.replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

if (!headline) {
  throw new Error('Could not find the static hero headline in index.html')
}

const font = fs.readFileSync(source)
const subset = await subsetFont(font, headline, { targetFormat: 'woff2' })
fs.writeFileSync(output, subset)
console.log(
  `Wrote ${output} (${subset.length} bytes) for "${headline}"`,
)
