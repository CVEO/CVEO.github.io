import { catalog, keyOf, citation } from './catalog'
import graph from '../data/knowledge-graph.json'
import resources from '../data/open-projects.json'
import software from '../data/software.json'
import { directions } from '../data/directions.json'

const labels = new Map(directions.flatMap(d => d.papers.map(p => [p.slug, p.label] as const)))
const groups = new Map(graph.nodes.filter(n => n.type === 'paper').map(n => [n.id.slice(6), n.dirIndex]))
const picks = [['MSSDF','STARS'],['RoofMapNet','FACTS'],['EXP-CASA','黄河流域植被']]
const summaries: Record<string,string> = {
  RoofMapNet: '从高分辨率影像中提取几何图元，描述建筑屋顶结构。',
  'EXP-CASA': '用光能利用率模型估算陆地植被净初级生产力。',
  '黄河流域植被': '分析 2003 至 2020 年黄河流域的植被覆盖变化。'
}

export async function explorer() {
  const {records} = await catalog()
  const papers = records.map(record => {
    const {paper, url, info, links, related} = record
    const id = keyOf(paper.id)
    const p = paper.data
    const name = info?.name || labels.get(id) || ''
    const assets = resources.filter(r => r.relatedPaper === id)
    const tools = software.filter(s => s.relatedPapers.includes(id))
    const items = [
      ...assets.map(r => [r.type === 'dataset' ? '数据集' : '代码',r.name,r.url]),
      ...tools.map(s => ['同方向软件',s.name,'/software/'+s.slug+'/']),
      ...links.map(m => ['关联成员',m.data.name,'/people/'+keyOf(m.id)+'/']),
      ...related.map(r => ['资助项目',r.title,'/projects/'+r.id+'/'])
    ]
    if (p.codeDataLink && !assets.some(r=>r.url===p.codeDataLink)) items.push(['资源','代码与数据',p.codeDataLink])
    if (p.wechatArticle) items.push(['解读','中文解读',p.wechatArticle])
    return {key:url.split('/')[2]!, group:groups.get(id) ?? -1,name,title:p.title,year:p.date.slice(0,4),
      date:p.date, journal:p.journal, authors:p.authors.map((a,i)=>a+(p.equalFirst?.includes(i)?'†':'')+(p.corresponding?.includes(i)?'*':'')).join(' · '),
      rank:[p.partition,p.ccfPartition].filter(Boolean).join(' · '), bib:citation(record),doi:p.link,summary:info?.zh[1] || summaries[name],items}
  })
  const branches = directions.map((d,i)=>({
    name:d.name, question:d.question, count:papers.filter(p=>p.group===i).length,
    picks:picks[i]!.map(label=>{
      const match = papers.find(p=>p.name===label && p.group===i)
      if (!match) throw new Error('Missing graph selection '+label)
      return match
    })
  }))
  return {papers,branches}
}
export type Work = Awaited<ReturnType<typeof explorer>>['papers'][number]
