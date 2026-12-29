// ブログ記事（content/blog/*.md）をビルドのときに変換する（leaguru#25）。
// - 記事1本ずつを、本文の HTML だけを持つ小さなファイルにする（開いた記事の分だけ読み込まれる）
// - 一覧に使う情報（題名・説明・日付・タグ）は 'virtual:blog-index' にまとめる
// 以前は全記事の本文が共通のプログラムに入り、トップを開いただけで全部読み込んで変換していた
import fs from 'node:fs'
import path from 'node:path'
import { marked } from 'marked'
import type { Plugin } from 'vite'

const DIR = path.resolve(import.meta.dirname, 'content/blog')
const VIRTUAL = 'virtual:blog-index'

function parseFrontmatter(raw: string): { data: Record<string, string | string[]>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!match) return { data: {}, body: raw }
  const [, fm, body] = match
  const data: Record<string, string | string[]> = {}
  for (const line of fm.split(/\r?\n/)) {
    const idx = line.indexOf(':')
    if (idx === -1) continue
    const key = line.slice(0, idx).trim()
    const rawVal = line.slice(idx + 1).trim()
    if (key === 'tags') {
      data.tags = rawVal.replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean)
    } else {
      data[key] = rawVal.replace(/^["']|["']$/g, '')
    }
  }
  return { data, body }
}

function readIndex() {
  return fs.readdirSync(DIR).filter(f => f.endsWith('.md')).sort()
    .map(f => {
      const { data } = parseFrontmatter(fs.readFileSync(path.join(DIR, f), 'utf8'))
      return {
        slug: f.replace(/\.md$/, ''),
        title: (data.title as string) ?? '',
        description: (data.description as string) ?? '',
        date: (data.date as string) ?? '',
        tags: (data.tags as string[]) ?? [],
      }
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function blogPosts(): Plugin {
  return {
    name: 'leaguru-blog-posts',
    resolveId(id) { if (id === VIRTUAL) return '\0' + VIRTUAL },
    load(id) {
      if (id === '\0' + VIRTUAL) return `export default ${JSON.stringify(readIndex())}`
      if (id.startsWith(DIR + path.sep) && id.endsWith('.md')) {
        const { body } = parseFrontmatter(fs.readFileSync(id, 'utf8'))
        return { code: `export default ${JSON.stringify(marked.parse(body, { async: false }))}`, moduleType: 'js' }
      }
    },
  }
}
