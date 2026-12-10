/** Scenes (and the shirt detail shots) were exported at 2400/1600/900; everything else at 1200/600. */
const WIDE = /\/images\/scenes\/|\/products\/shirt-(worn|weave|buttons)\./

/** webp srcset for an image path in /public, e.g. /images/products/onion.jpg → onion-1200.webp 1200w, … */
export function imageSrcSet(src: string) {
  const base = src.replace(/\.(jpe?g|png|webp)$/i, '')
  const widths = WIDE.test(src) ? [2400, 1600, 900] : [1200, 600]
  return widths.map((w) => `${base}-${w}.webp ${w}w`).join(', ')
}
