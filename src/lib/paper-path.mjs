import { createHash } from 'node:crypto'

// 以条目文件名作为稳定键。长标题、非 ASCII 标题用摘要缩短路径。
export function paperPath(id) {
  const key = id.replace(/\.md$/, '')
  const short = key.match(/^our\/([a-z0-9-]{1,36})$/)?.[1]
  return '/papers/' + (short || createHash('sha256').update(key).digest('hex').slice(0, 16)) + '/'
}
