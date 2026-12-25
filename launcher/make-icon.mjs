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

  // Warm charcoal rounded tile background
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

  // Crisp ivory document sheet
  ctx.strokeStyle = '#F6F5F1'
  ctx.lineWidth = Math.max(1.4, 3.6 * s)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()
  ctx.moveTo(20 * s, 32 * s)
  ctx.lineTo(20 * s, 15 * s)
  ctx.arcTo(20 * s, 12 * s, 23 * s, 12 * s, 3 * s)
  ctx.lineTo(39 * s, 12 * s)
  ctx.lineTo(50 * s, 23 * s)
  ctx.lineTo(50 * s, 49 * s)
  ctx.arcTo(50 * s, 52 * s, 47 * s, 52 * s, 3 * s)
  ctx.lineTo(34 * s, 52 * s)
  ctx.stroke()

  // Folded corner
  ctx.beginPath()
  ctx.moveTo(39 * s, 12 * s)
  ctx.lineTo(39 * s, 23 * s)
  ctx.lineTo(50 * s, 23 * s)
  ctx.stroke()

  // Two clean text lines
  ctx.beginPath()
  ctx.moveTo(28 * s, 29 * s)
  ctx.lineTo(42 * s, 29 * s)
  ctx.moveTo(28 * s, 36.5 * s)
  ctx.lineTo(42 * s, 36.5 * s)
  ctx.stroke()

  // Mathematically exact 45-degree rotated paperclip at bottom-left
  ctx.save()
  ctx.translate(22 * s, 43 * s)
  ctx.rotate(Math.PI / 4)
  ctx.strokeStyle = '#9BC5E3'
  ctx.lineWidth = Math.max(1.4, 3.3 * s)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(-5.2 * s, -7.5 * s)
  ctx.lineTo(-5.2 * s, 7.5 * s)
  ctx.arc(0, 7.5 * s, 5.2 * s, Math.PI, 0, true)
  ctx.lineTo(5.2 * s, -6.5 * s)
  ctx.arc(2.4 * s, -6.5 * s, 2.8 * s, 0, Math.PI, true)
  ctx.lineTo(-0.4 * s, 5.5 * s)
  ctx.stroke()
  ctx.restore()

  return canvas.toBuffer('image/png')
}

const sizes = [16, 32, 48, 256]
const pngs = sizes.map(renderPng)
const headerSize = 6 + sizes.length * 16
let offset = headerSize

const header = Buffer.alloc(headerSize)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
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
