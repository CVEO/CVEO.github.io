import type { Work } from './explorer'

const el = (id:string) => document.getElementById(id)!
const root = el('explorer')
const papers: Work[] = JSON.parse(root.dataset.papers!)
const branches = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-branch]'))
const picks = Array.from(root.querySelectorAll<HTMLAnchorElement>('#tree [data-work]'))
const modes = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mode]'))
const query = el('work-query') as HTMLInputElement
const filter = el('work-filter') as HTMLSelectElement
const share = el('work-share') as HTMLTextAreaElement
const year = el('work-year') as HTMLSelectElement
const source = el('work-source-filter') as HTMLSelectElement
const mobile = matchMedia('(max-width:900px)')
const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#research-tabs button'))
const list = el('work-list')
const info = el('work-info')
const size = 6
const normalize = (s:string)=>s.toLowerCase().replace(/[\s,，.:_-]+/g,'')
const fields = papers.map(p=>normalize([p.name,p.title,p.authors,p.journal,p.doi,p.summary,...p.items.flat()].join(' ')))
let mode = 'tree', key = '', page = 0

function rememberScroll() {
  history.replaceState({explorer:true,y:scrollY},'')
}

function updateURL(push:boolean, previousY=scrollY) {
  const params = new URLSearchParams({view:mode})
  if (mode === 'index') {
    if (query.value) params.set('q',query.value)
    if (filter.value !== 'all') params.set('dir',filter.value)
    if (source.value !== 'all') params.set('src',source.value)
    if (year.value !== 'all') params.set('year',year.value)
    if (page) params.set('page',String(page))
  }
  if (mode !== 'map' && key) params.set('paper',key)
  if (mode==='index') params.delete('view')
  const url = (mode==='index'?'#papers':'#kg-graph') + (params.size ? '?'+params : '')
  if (location.hash !== url) {
    if (push) {
      history.replaceState({explorer:true,y:previousY},'')
      history.pushState({explorer:true},'',url)
    } else history.replaceState({explorer:true},'',url)
  }
}

function details(p:Work) {
  key = p.key
  info.hidden = false
  share.hidden = true
  el('copy-bib').textContent = '复制 BibTeX'
  el('copy-work').textContent = '复制链接'
  el('work-source').textContent = p.group < 0 ? '合作论文' : branches[p.group]!.querySelector('span')!.textContent
  el('work-name').textContent = p.name || p.title
  el('work-meta').textContent = [p.date,p.journal,p.rank].filter(Boolean).join(' · ')
  el('work-summary').textContent = p.summary || (p.name ? p.title : '')
  el('work-authors').textContent = mode==='index' ? p.authors + (p.authors.includes('†')?'　† 共同第一作者':'') + (p.authors.includes('*')?'　* 通讯作者':'') : ''
  root.querySelectorAll<HTMLElement>('[data-figure]').forEach(fig=>fig.hidden = Number(fig.dataset.figure)!==p.group)
  el('work-page').setAttribute('href','/papers/'+key+'/')
  el('more-work').hidden = mode !== 'tree'
  const groups = new Map<string,HTMLElement>()
  const dl = el('work-relations')
  dl.replaceChildren()
  for (const [type,label,url] of p.items) {
    if (!type || !label || !url) continue
    if (!groups.has(type)) {
      const dt = document.createElement('dt')
      dt.textContent = type
      const dd = document.createElement('dd')
      dl.append(dt,dd)
      groups.set(type,dd)
    }
    const a = document.createElement('a')
    a.textContent = label
    a.href = url
    groups.get(type)!.append(a)
  }
  branches.forEach((b,i)=>b.setAttribute('aria-pressed',String(p.group===i)))
  root.querySelectorAll<HTMLElement>('[data-work]').forEach(a=>a.setAttribute('aria-current',String(a.dataset.work===key)))
  positionInfo()
}

function positionInfo(){
  if(mode==='index' && mobile.matches){
    const item = list.querySelector('[aria-current=true]')
    if(item) item.after(info)
  } else if (mode==='tree' && mobile.matches) el('tree').append(info)
  else el(mode==='index'?'directory':'explore-layout').append(info)
}

function render() {
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  el('map-panel').hidden = mode !== 'map'
  el('explore-layout').hidden = mode === 'map'
  el('tree').hidden = mode !== 'tree'
  el('work-index').hidden = mode !== 'index'
  if (mode === 'map') return
  if (mode === 'tree') {
    if (!picks.some(a=>a.dataset.work===key)) key = picks[0]!.dataset.work!
    details(papers.find(p=>p.key===key)!)
    return
  }
  filter.disabled = source.value==='collab'
  if (filter.disabled) filter.value = 'all'
  filter.options[0]!.textContent = filter.disabled ? '合作论文暂未按方向分类' : '全部方向'
  const tokens = query.value.trim().split(/\s+/).map(normalize)
  const ranges:Record<string,number> = {'0':2010,'2011':2015,'2016':2020,'2021':2023,'2024':Infinity}
  const first = Number(year.value)||0
  const lastYear = ranges[year.value] ?? Infinity
  const hits = papers.filter((p,i)=>Number(p.year)>=first && Number(p.year)<=lastYear &&
    (source.value==='all'||(source.value==='collab'?p.group===-1:p.group>=0)) &&
    (filter.value==='all'||String(p.group)===filter.value) && tokens.every(t=>fields[i]!.includes(t)))
  const last = Math.max(0,Math.ceil(hits.length/size)-1)
  const selectedIndex = hits.findIndex(p=>p.key===key)
  page = selectedIndex>=0 ? Math.floor(selectedIndex/size) : Math.min(page,last)
  const shown = hits.slice(page*size,page*size+size)
  el('matches').textContent = hits.length ? hits.length+' 篇 · '+(page+1)+' / '+(last+1) : '未找到论文，请调整检索条件'
  ;(el('prev-work') as HTMLButtonElement).disabled = !page
  ;(el('next-work') as HTMLButtonElement).disabled = page===last
  el('directory').append(info)
  list.replaceChildren()
  for (const p of shown) {
    const a = document.createElement('a')
    a.href = '/papers/'+p.key+'/'
    a.dataset.work = p.key
    const meta = document.createElement('small')
    meta.textContent = [p.date,p.rank,p.group<0?'合作论文':'一作或通讯',p.name,...p.items.filter(r=>['数据集','代码'].includes(r[0]!)).map(r=>r[1])].filter(Boolean).filter((v,i,arr)=>arr.indexOf(v)===i).join(' · ')
    const byline = document.createElement('small')
    byline.textContent = p.authors.split(' · ')[0] + ' 等 · ' + p.journal
    a.append(meta,p.title,byline)
    list.append(a)
  }
  const selected = shown.find(p=>p.key===key) || shown[0]
  if (selected) {
    const compact = mobile.matches && hits.length>1 && selectedIndex<0
    details(selected)
    if (compact) {
      info.hidden=true
      key=''
      list.querySelector('[aria-current=true]')?.removeAttribute('aria-current')
    }
  }
  else { info.hidden = true; key = '' }
}

function activate(tab:string) {
  for (const b of tabs) {
    const on = b.dataset.tab===tab
    el(b.getAttribute('aria-controls')!).classList.toggle('hidden',!on)
    b.setAttribute('aria-selected',String(on))
    b.tabIndex=on?0:-1
    for(const cls of ['bg-white','text-brand-900','shadow-sm']) b.classList.toggle(cls,on)
    b.classList.toggle('text-slate-600',!on)
  }
  const language = el('language')
  language.setAttribute('href',tab==='papers'?'/en/publications/':'/en/research/')
  language.textContent = tab==='patents'||tab==='open' ? 'EN · Overview' : 'EN'
}

function restore() {
  const [hash, raw] = location.hash.slice(1).split('?')
  const params = new URLSearchParams(raw)
  const oldDir = hash?.match(/^kg-dir-([012])$/)?.[1]
  const directory = ['papers','our','collaborative'].includes(hash || '') || params.get('view')==='index'
  mode = directory ? 'index' : params.get('view')==='map'?'map':'tree'
  const tab = directory ? 'papers' : hash==='open'||hash==='patents'?hash:'overview'
  activate(tab)
  key = params.get('paper') || ''
  if (mode==='tree' && !key) key = branches[Number(oldDir ?? params.get('dir'))]?.nextElementSibling?.querySelector<HTMLElement>('[data-work]')?.dataset.work || ''
  page = Math.max(0,parseInt(params.get('page')||'0',10)||0)
  query.value = params.get('q') || ''
  filter.value = params.get('dir') || 'all'
  year.value = params.get('year') || 'all'
  source.value = hash==='our'?'our':hash==='collaborative'||filter.value==='-1'?'collab':params.get('src')||'all'
  for(const control of [year,filter,source]) if(!control.value) control.value='all'
  render()
}

function openView(next:string,group='all'){
  const previousY = scrollY
  mode = next
  activate(mode==='index'?'papers':'overview')
  query.value = ''
  source.value = year.value = 'all'
  filter.value = group
  page = 0
  render()
  updateURL(true,previousY)
  locate()
}

tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>{
    if (tab.getAttribute('aria-selected')==='true') return
    rememberScroll()
    history.pushState(null,'','#'+tab.dataset.tab)
    restore()
    locate()
  })
  tab.addEventListener('keydown',e=>{
    const to = ({ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1} as Record<string,number>)[e.key]
    if(to===undefined)return
    e.preventDefault()
    const next=tabs[(to+tabs.length)%tabs.length]!
    next.focus()
    next.click()
  })
})
mobile.addEventListener('change',()=>{
  if(mode==='index') render()
  else positionInfo()
})
document.addEventListener('click',e=>{
  const link=(e.target as Element).closest('a')
  if(link && !e.defaultPrevented && link.origin===location.origin && link.pathname!==location.pathname) rememberScroll()
})

modes.forEach(b=>b.addEventListener('click',()=>openView(b.dataset.mode!)))
el('kg-related').addEventListener('click',()=>{
  const id = el('kg-detail-link').getAttribute('href')?.split('/')[2]
  if (!id) return
  key = id
  openView('index')
  revealSelection()
})
el('more-work').addEventListener('click',()=>openView('index',String(papers.find(p=>p.key===key)!.group)))
root.addEventListener('click',e=>{
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-work],[data-branch]')
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  const target = a.dataset.work || a.nextElementSibling?.querySelector<HTMLElement>('[data-work]')?.dataset.work
  const previousY = scrollY
  details(papers.find(p=>p.key===target)!)
  updateURL(true,previousY)
  if (matchMedia('(max-width:900px)').matches && a.dataset.work) {
    revealSelection()
    if (e.detail===0) el('work-page').focus({preventScroll:true})
  }
})
el('clear-work').addEventListener('click',()=>{key='';openView('index');query.focus()})
for (const control of [query,filter,year,source]) {
  control.addEventListener('input',()=>{page=0;key='';render();updateURL(false)})
}
for (const [i,id] of ['prev-work','next-work'].entries()) {
  el(id).addEventListener('click',()=>{page+=i?1:-1;key='';render();updateURL(true)})
}
for (const type of ['copy-work','copy-bib']) {
  const btn=el(type)
  btn.addEventListener('click',async()=>{
    const route = mode==='index'?'#papers?paper=':'#kg-graph?view=tree&paper='
    const value=type==='copy-work'?location.href.split('#')[0]+route+key:papers.find(p=>p.key===key)!.bib
    try {
      await navigator.clipboard.writeText(value)
      btn.textContent='已复制'
    } catch {
      share.value=value
      share.hidden=false
      share.select()
      btn.textContent='请手动复制'
    }
  })
}

function revealSelection(){
  if(mobile.matches) info.scrollIntoView({behavior:'instant'})
}
function locate(){
  el(mode==='map'?'kg-title':'research-tabs').scrollIntoView({block:'start',behavior:'instant'})
}
function navigate(){
  restore()
  const y=history.state?.y
  if(typeof y==='number') requestAnimationFrame(()=>window.scrollTo({top:y,behavior:'instant'}))
  else if(location.hash){
    locate()
    if (mode!=='map' && new URLSearchParams(location.hash.split('?')[1]).get('paper')===key) revealSelection()
  }
}
window.addEventListener('DOMContentLoaded',navigate)
window.addEventListener('hashchange',navigate)
el('back-work').addEventListener('click',()=>{
  const active = root.querySelector<HTMLElement>((mode==='tree'?'#tree':'#work-list')+' [aria-current=true]')
  active?.focus({preventScroll:true})
  active?.scrollIntoView({block:'center',behavior:'instant'})
})
