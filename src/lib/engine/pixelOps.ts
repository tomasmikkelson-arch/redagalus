import { Point, util, type FabricImage } from 'fabric'

/** Ensures the image's underlying element is a mutable canvas, so raster edits
 * (eraser, blur/pixelate, crop) can be painted directly and later re-serialized. */
export function ensureCanvasElement(image: FabricImage): HTMLCanvasElement {
  const el = image.getElement()
  if (el instanceof HTMLCanvasElement) return el

  const source = el as HTMLImageElement
  const width = source.naturalWidth || image.width
  const height = source.naturalHeight || image.height
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(source, 0, 0, width, height)
  image.setElement(canvas, { width, height })
  return canvas
}

/** Converts a point in canvas scene coordinates into pixel coordinates on the
 * image's own raster element (origin top-left, 0..element.width/height). */
export function scenePointToImagePixel(image: FabricImage, scenePoint: Point): Point {
  const matrix = image.calcTransformMatrix()
  const inverse = util.invertTransform(matrix)
  const local = util.transformPoint(scenePoint, inverse)
  return new Point(local.x + image.width / 2, local.y + image.height / 2)
}

export function pixelateRegion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  blockSize: number,
) {
  const size = Math.max(2, Math.round(blockSize))
  const rx = Math.max(0, Math.floor(x))
  const ry = Math.max(0, Math.floor(y))
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(w))
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(h))
  if (rw <= 0 || rh <= 0) return

  const imageData = ctx.getImageData(rx, ry, rw, rh)
  const data = imageData.data
  for (let by = 0; by < rh; by += size) {
    for (let bx = 0; bx < rw; bx += size) {
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      let count = 0
      const bw = Math.min(size, rw - bx)
      const bh = Math.min(size, rh - by)
      for (let dy = 0; dy < bh; dy++) {
        for (let dx = 0; dx < bw; dx++) {
          const idx = ((by + dy) * rw + (bx + dx)) * 4
          r += data[idx]
          g += data[idx + 1]
          b += data[idx + 2]
          a += data[idx + 3]
          count++
        }
      }
      r = Math.round(r / count)
      g = Math.round(g / count)
      b = Math.round(b / count)
      a = Math.round(a / count)
      for (let dy = 0; dy < bh; dy++) {
        for (let dx = 0; dx < bw; dx++) {
          const idx = ((by + dy) * rw + (bx + dx)) * 4
          data[idx] = r
          data[idx + 1] = g
          data[idx + 2] = b
          data[idx + 3] = a
        }
      }
    }
  }
  ctx.putImageData(imageData, rx, ry)
}

/** Simple, dependency-free box blur used for the privacy blur tool. */
export function blurRegion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  const rx = Math.max(0, Math.floor(x))
  const ry = Math.max(0, Math.floor(y))
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(w))
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(h))
  if (rw <= 0 || rh <= 0) return

  const passes = 2
  const r = Math.max(1, Math.round(radius))
  const imageData = ctx.getImageData(rx, ry, rw, rh)
  let data: Uint8ClampedArray = imageData.data
  for (let p = 0; p < passes; p++) {
    data = boxBlurPass(data, rw, rh, r, true)
    data = boxBlurPass(data, rw, rh, r, false)
  }
  const output = new ImageData(rw, rh)
  output.data.set(data)
  ctx.putImageData(output, rx, ry)
}

function boxBlurPass(data: Uint8ClampedArray, w: number, h: number, radius: number, horizontal: boolean): Uint8ClampedArray {
  const out = new Uint8ClampedArray(data.length)
  const size = radius * 2 + 1
  if (horizontal) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0, a = 0, count = 0
        for (let k = -radius; k <= radius; k++) {
          const xx = x + k
          if (xx < 0 || xx >= w) continue
          const idx = (y * w + xx) * 4
          r += data[idx]; g += data[idx + 1]; b += data[idx + 2]; a += data[idx + 3]
          count++
        }
        const outIdx = (y * w + x) * 4
        out[outIdx] = r / count
        out[outIdx + 1] = g / count
        out[outIdx + 2] = b / count
        out[outIdx + 3] = a / count
      }
    }
  } else {
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        let r = 0, g = 0, b = 0, a = 0, count = 0
        for (let k = -radius; k <= radius; k++) {
          const yy = y + k
          if (yy < 0 || yy >= h) continue
          const idx = (yy * w + x) * 4
          r += data[idx]; g += data[idx + 1]; b += data[idx + 2]; a += data[idx + 3]
          count++
        }
        const outIdx = (y * w + x) * 4
        out[outIdx] = r / count
        out[outIdx + 1] = g / count
        out[outIdx + 2] = b / count
        out[outIdx + 3] = a / count
      }
    }
  }
  void size
  return out
}
