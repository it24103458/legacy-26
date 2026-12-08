import raw from '../data/memories.json'
import { asset } from './asset.js'

const all = raw.map((m) => ({ ...m, src: asset(m.src), thumb: asset(m.thumb) }))

export const memories = all

/** Pick photos by their number in the archive (1-based, as in legacy25-007.webp). */
export const pick = (...ids) => ids.map((id) => all.find((m) => m.id === id)).filter(Boolean)

export const landscape = all.filter((m) => m.w > m.h)
export const portrait = all.filter((m) => m.h >= m.w)
