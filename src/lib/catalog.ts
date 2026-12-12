import { getCollection, type CollectionEntry } from 'astro:content'
import { authors, spotlights } from '../data/spotlights'
import publicationDetails from '../data/publication-details.json'
import projects from '../data/research-projects.json'
import { paperPath } from './paper-path.mjs'

type Member = CollectionEntry<'members'>
export const keyOf = (id: string) => id.replace(/\.md$/, '')
export const projectMembers: Record<string, string[]> = {
  'land-cover-transfer': ['researcher-cgz'],
  'few-shot-land-cover': ['researcher-cgz']
}

export async function catalog() {
  const [members, papers] = await Promise.all([getCollection('members'), getCollection('papers')])
  const people = new Map(members.map(m => [keyOf(m.id), m]))
  const work = projects.flatMap(p => {
    if (!p.id || !projectMembers[p.id]) return []
    return [{ ...p, id: p.id, members: projectMembers[p.id]!.map(id => {
      const person = people.get(id)
      if (!person) throw new Error('Unknown member ' + id)
      return person
    }) }]
  })
  const records = papers.map(paper => {
    const info = spotlights[keyOf(paper.id)]
    const links = info ? paper.data.authors.map(a => people.get(authors[a] || '')).filter((m): m is Member => !!m) : []
    const related = work.filter(p => info?.projects.includes(p.id))
    if (info && related.length !== info.projects.length) throw new Error('Missing project for ' + paper.id)
    return { paper, info, links, related, url: paperPath(paper.id) }
  }).sort((a,b) => b.paper.data.date.localeCompare(a.paper.data.date))
  if (new Set(records.map(r => r.url)).size !== records.length) throw new Error('Duplicate paper URL')
  return { records, members, work }
}

export type RecordEntry = Awaited<ReturnType<typeof catalog>>['records'][number]

const escapeTex = (s: string) => s.replace(/<[^>]+>/g, '').replace(/([&%$#_{}])/g, '\\$1')
export function citation({paper, info, url}: RecordEntry) {
  const p = paper.data
  const doi = p.link?.match(/^https?:\/\/(?:dx\.)?doi\.org\/(.+)$/i)?.[1]
  const year = p.date.slice(0,4)
  const key = 'CVEO' + year + url.split('/')[2]
  const conference = /\b(conference|symposium|proceedings|workshop|IGARSS)\b/i.test(p.journal)
  // 仅补录 DOI 与题名一致的出版字段。来源见 docs/两批优化验收.md。
  const extra = (publicationDetails as Record<string, {volume?:string,number?:string,pages?:string}>)[doi?.toLowerCase() || '']
  const fields = {
    title: '{' + escapeTex(p.title) + '}', author: p.authors.map(escapeTex).join(' and '),
    [conference ? "booktitle" : "journal"]: escapeTex(p.journal), year, volume: extra?.volume ?? info?.volume, number:extra?.number, pages:extra?.pages,
    doi, url: p.link?.startsWith('http') ? p.link : undefined
  }
  return (conference ? '@inproceedings{' : '@article{') + key + ',\n' + Object.entries(fields).filter(([,v]) => v)
    .map(([field,value]) => '  ' + field + ' = {' + value + '}').join(',\n') + '\n}'
}
