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

// Read chapter headings first so numbered plot beats cannot turn into chapters.
export function outlineRows(source) {
  const lines=source.split(/\r?\n/).map(s=>s.trim().replace(/^[#>\s•-]+/,'').replace(/\*\*|__/g,'').trim()).filter(Boolean)
  const heading=/^(?:\d+[.)]\s*)?(?:chapter|ch\.)\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen)\b\s*[:.\-–—)]*\s*(.*)$/i
  const numbered=/^\d+[.)]\s+(.+)$/
  const pattern=lines.some(l=>heading.test(l))?heading:lines.some(l=>numbered.test(l))?numbered:null
  const rows=[]
  for(const line of lines){
    const match=pattern?.exec(line)
    if(pattern&&!match){
      const last=rows.at(-1)
      if(last)last.notes+=(last.notes?'\n':'')+line
      continue
    }
    const title=match?(match[1]||line):line
    if(title.length>150||(!pattern&&(/[:：]|[.!?]$/.test(title)||title.length>95)))throw Error('Use Chapter 1: Title headings above notes, or paste only titles, one per line.')
    rows.push({title,notes:''})
  }
  if(!rows.length||new Set(rows.map(r=>r.title.toLowerCase())).size!==rows.length)throw Error('Enter distinct chapter titles.')
  return rows
}

export async function finishPlan(seed,size,request){
  const all=seed.slice()
  if(all.length>size)throw Error('Increase the chapter total or trim the pasted outline.')
  while(all.length<size){
    const n=Math.min(4,size-all.length)
    const prior=all.map((x,i)=>(i+1)+'. '+x.title+' — '+x.notes.slice(0,210)).join('\n')
    const task='Plan chapters '+(all.length+1)+' through '+(all.length+n)+' of '+size+'. Return exactly '+n+' NEW chapters as JSON. Use unique unnumbered titles and 25–40 words of notes each. Include concrete events, changes and transitions. '+(all.length+n===size?'Resolve the book in the final chapter.':'Keep the central conflict open for later chapters.')
    const part=parsePlan(await request(n,prior,task,all.length),n)
    if(part.some(x=>all.some(y=>y.title.toLowerCase()===x.title.toLowerCase())))throw Error('The model repeated a title. Try planning again.')
    all.push(...part)
  }
  return all
}
