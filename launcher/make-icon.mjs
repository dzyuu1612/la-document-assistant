import { writeFileSync } from 'node:fs'
import { createCanvas } from '@napi-rs/canvas'

const outPath = process.argv[2]
const pngOutPath = process.argv[3]
if (!outPath) {
  console.error('Usage: node make-icon.mjs <output.ico> [output.png]')
  process.exit(1)
}

function renderPng(size) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')
  const s = size / 64

  // Warm rounded tile background
  const r = 14 * s
  ctx.fillStyle = '#1E1D1A'
  ctx.beginPath()
  ctx.moveTo(r, 0)
  ctx.arcTo(size, 0, size, size, r)
  ctx.arcTo(size, size, 0, size, r)
  ctx.arcTo(0, size, 0, 0, r)
  ctx.arcTo(0, 0, size, 0, r)
  ctx.closePath()
  ctx.fill()

  // Crisp page outline + paperclip stroke in warm ivory
  ctx.strokeStyle = '#F6F5F1'
  ctx.lineWidth = Math.max(1.4, 3.6 * s)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Page contour
  ctx.beginPath()
  ctx.moveTo(21 * s, 35 * s)
  ctx.lineTo(21 * s, 15 * s)
  ctx.arcTo(21 * s, 12 * s, 24 * s, 12 * s, 3 * s)
  ctx.lineTo(39 * s, 12 * s)
  ctx.lineTo(50 * s, 23 * s)
  ctx.lineTo(50 * s, 49 * s)
  ctx.arcTo(50 * s, 52 * s, 47 * s, 52 * s, 3 * s)
  ctx.lineTo(33 * s, 52 * s)
  ctx.stroke()

  // Folded corner
  ctx.beginPath()
  ctx.moveTo(39 * s, 12 * s)
  ctx.lineTo(39 * s, 23 * s)
  ctx.lineTo(50 * s, 23 * s)
  ctx.stroke()

  // Two reading lines
  ctx.beginPath()
  ctx.moveTo(29 * s, 30 * s)
  ctx.lineTo(42 * s, 30 * s)
  ctx.moveTo(29 * s, 37 * s)
  ctx.lineTo(42 * s, 37 * s)
  ctx.stroke()

  // Paperclip accent in soft pastel blue
  ctx.strokeStyle = '#9BC5E3'
  ctx.lineWidth = Math.max(1.4, 3.4 * s)
  ctx.beginPath()
  ctx.moveTo(25 * s, 33 * s)
  ctx.lineTo(14.5 * s, 43.5 * s)
  ctx.arc(18.5 * s, 47.5 * s, 5.6 * s, Math.PI * 0.75, Math.PI * 1.75, true)
  ctx.lineTo(33 * s, 40 * s)
  ctx.stroke()

  return canvas.toBuffer('image/png')
}

// Build standard Windows ICO containing PNG frames (16, 32, 48, 256)
const sizes = [16, 32, 48, 256]
const pngs = sizes.map(renderPng)
const headerSize = 6 + sizes.length * 16
let offset = headerSize

const header = Buffer.alloc(headerSize)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type = ICO
header.writeUInt16LE(sizes.length, 4)

for (let i = 0; i < sizes.length; i++) {
  const pos = 6 + i * 16
  const sz = sizes[i]
  header.writeUInt8(sz === 256 ? 0 : sz, pos)
  header.writeUInt8(sz === 256 ? 0 : sz, pos + 1)
  header.writeUInt8(0, pos + 2)
  header.writeUInt8(0, pos + 3)
  header.writeUInt16LE(1, pos + 4)
  header.writeUInt16LE(32, pos + 6)
  header.writeUInt32LE(pngs[i].length, pos + 8)
  header.writeUInt32LE(offset, pos + 12)
  offset += pngs[i].length
}

writeFileSync(outPath, Buffer.concat([header, ...pngs]))
console.log('Generated icon:', outPath, '(' + offset + ' bytes)')
if (pngOutPath) {
  const png512 = renderPng(512)
  writeFileSync(pngOutPath, png512)
  console.log('Generated PNG:', pngOutPath, '(' + png512.length + ' bytes)')
}
