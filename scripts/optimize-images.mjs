// Crop and optimise the photos in public/images (see IMAGES.md).
//
//   npm run images:optimize
//
// Downloads land in public/images/<dir>/<name>.jpg. On first run each original is
// moved to images-src/<dir>/<name>.jpg (kept full size, not shipped), so re-running
// always starts from the original and never re-compresses an already-optimised file.
//
// Outputs, next to where the original was:
//   products, aisles  <name>-1200.webp  <name>-600.webp                 + <name>.jpg (1200w)
//   scenes            <name>-2400.webp  <name>-1600.webp  <name>-900.webp + <name>.jpg (1600w)
// Cover crop, centred, quality 78. Never upscales: a small original gives smaller outputs.

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = path.join(root, 'public', 'images')
const SRC = path.join(root, 'images-src')
const QUALITY = 78

// Ratios from IMAGES.md. Anything in products/ or aisles/ not listed here uses the folder default.
const SCENES = {
  'scenes/hero-produce-crate': [4, 5],
  'scenes/fresh-farmer': [3, 4],
  'scenes/fashion-handloom': [3, 2],
  'scenes/beauty-ayurveda': [3, 2],
  'scenes/home-clay-cane': [3, 2],
  'scenes/spice-promo': [1, 1],
  'scenes/spice-mill-banner': [5, 1],
  'scenes/spice-roasting': [1, 1],
  'scenes/weaver-loom': [4, 5],
  'products/shirt-worn': [4, 5],
  'products/shirt-weave': [4, 5],
  'products/shirt-buttons': [4, 5],
}
const DEFAULTS = { products: [1, 1], aisles: [4, 3] }

function specFor(dir, name) {
  const key = `${dir}/${name}`
  if (SCENES[key]) return { ratio: SCENES[key], widths: [2400, 1600, 900], jpg: 1600 }
  if (DEFAULTS[dir]) return { ratio: DEFAULTS[dir], widths: [1200, 600], jpg: 1200 }
  return null
}

const exists = (p) => fs.access(p).then(() => true, () => false)

async function processOne(dir, name) {
  const spec = specFor(dir, name)
  if (!spec) return null
  const original = path.join(SRC, dir, `${name}.jpg`)
  const published = path.join(PUBLIC, dir, `${name}.jpg`)

  // A fresh download (newer than our last output) replaces the kept original.
  const firstOut = path.join(PUBLIC, dir, `${name}-${spec.widths[0]}.webp`)
  const fresh =
    (await exists(published)) &&
    (!(await exists(firstOut)) || (await fs.stat(published)).mtimeMs > (await fs.stat(firstOut)).mtimeMs + 1000)

  // First run (or a replacement): keep the full-size download as the source of truth.
  if (!(await exists(original)) || fresh) {
    await fs.mkdir(path.dirname(original), { recursive: true })
    await fs.rename(published, original)
  }

  const meta = await sharp(original).metadata()
  const [rw, rh] = spec.ratio
  // Largest centred crop of the original at the target ratio
  const cropW = Math.min(meta.width, Math.floor((meta.height * rw) / rh))
  const cropH = Math.floor((cropW * rh) / rw)
  const base = sharp(original)
    .rotate() // honour EXIF orientation
    .extract({
      left: Math.floor((meta.width - cropW) / 2),
      top: Math.floor((meta.height - cropH) / 2),
      width: cropW,
      height: cropH,
    })

  const made = []
  for (const w of spec.widths) {
    const out = path.join(PUBLIC, dir, `${name}-${w}.webp`)
    await base.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(out)
    made.push(path.basename(out))
  }
  await base
    .clone()
    .resize({ width: spec.jpg, withoutEnlargement: true })
    .jpeg({ quality: QUALITY, mozjpeg: true, progressive: true })
    .toFile(published)
  made.push(path.basename(published))
  return { file: `${dir}/${name}.jpg`, crop: `${cropW}×${cropH}`, upscaleAvoided: cropW < spec.widths[0], made }
}

async function main() {
  const names = new Map() // "dir/name" -> [dir, name]
  for (const dir of ['products', 'aisles', 'scenes']) {
    for (const base of [path.join(PUBLIC, dir), path.join(SRC, dir)]) {
      if (!(await exists(base))) continue
      for (const f of await fs.readdir(base)) {
        const m = f.match(/^(.+)\.jpe?g$/i)
        if (m && !/-\d+$/.test(m[1])) names.set(`${dir}/${m[1]}`, [dir, m[1]])
      }
    }
  }
  if (names.size === 0) {
    console.log('No source images found in public/images or images-src. Nothing to do.')
    return
  }
  let ok = 0
  for (const [key, [dir, name]] of [...names].sort()) {
    try {
      const r = await processOne(dir, name)
      if (!r) { console.log(`skip  ${key} (not in IMAGES.md)`); continue }
      ok++
      console.log(`ok    ${r.file.padEnd(34)} crop ${r.crop.padEnd(11)}${r.upscaleAvoided ? ' (smaller than target, not upscaled)' : ''}`)
    } catch (err) {
      console.error(`FAIL  ${key}: ${err.message}`)
      process.exitCode = 1
    }
  }
  console.log(`\n${ok} image(s) optimised.`)
}

await main()
