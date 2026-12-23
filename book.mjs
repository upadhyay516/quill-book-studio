const str = { type: 'string' }
function record(properties) {
  return { type: 'object', properties, required: Object.keys(properties), additionalProperties: false }
}
export const memoryFormat = record({ summary: str, characters: str, world: str })
export const planFormat = n => record({
  chapters: { type: 'array', minItems: n, maxItems: n, items: record({title: str, notes: str}) }
})

export function parsePlan(raw, n) {
  const { chapters } = JSON.parse(raw)
  const valid = v => typeof v === 'string' && v.trim()
  if (!Array.isArray(chapters) || chapters.length !== n ||
      chapters.some(ch => !valid(ch?.title) || !valid(ch.notes)) ||
      new Set(chapters.map(ch => ch.title.trim().toLowerCase())).size !== n)
    throw Error('Outline incomplete or repeated. Try fewer chapters.')
  return chapters.map(ch => ({title: ch.title.trim().slice(0,150), notes: ch.notes.trim().slice(0,600)}))
}

export function readMemory(value) {
  const result = {}
  for (const key of memoryFormat.required) {
    if (typeof value?.[key] !== 'string') throw Error('Missing continuity information.')
    result[key] = value[key].trim().slice(0,550)
  }
  if (!result.summary) throw Error('Empty chapter summary.')
  return result
}

// Detect revisions without keeping a second copy of the manuscript.
export function revision(text) {
  let hash = 0
  for (let i=0; i<text.length; i++) hash = (Math.imul(hash,31)+text.charCodeAt(i))|0
  return text.length+'-'+hash
}
export function currentMemory(ch, plain) {
  return ch.recap?.revision === revision(plain(ch.body)) ? ch.recap : null
}

export function continuity(chapters, plain, query) {
  const keys = new Set(query.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu)||[])
  const notes = chapters.map((ch,i) => {
    const m = currentMemory(ch,plain)
    if (!m) return null
    const text = [m.summary,m.characters,m.world].join(' ').toLowerCase()
    return {i,m,score:[...keys].filter(k=>text.includes(k)).length}
  }).filter(Boolean)
  const recent = notes.slice(-2)
  const related = notes.slice(0,-2).sort((a,b)=>b.score-a.score||b.i-a.i).slice(0,3)
  return [...related,...recent].sort((a,b)=>a.i-b.i).map(({i,m})=>
    '#'+(i+1)+' '+m.summary.slice(0,230)+' | Cast: '+m.characters.slice(0,200)+' | World: '+m.world.slice(0,180)
  ).join('\n')
}

export function duration(seconds) {
  const n=Math.round(seconds)
  return Math.floor(n/60)+'m '+String(n%60).padStart(2,'0')+'s'
}
export function progressLabel(seconds,w,target) {
  const rate=w/Math.max(seconds,1)
  const estimate=seconds>=5 && w>=25 && w<target ? '~'+duration((target-w)/rate)+' left' : 'Estimating…'
  return [w.toLocaleString()+' words',Math.round(60*rate)+' words/min',duration(seconds)+' elapsed',estimate].join('  ·  ')
}
