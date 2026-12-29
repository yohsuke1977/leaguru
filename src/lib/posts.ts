import index from 'virtual:blog-index'

// ⚠️ このファイルはブログのページからだけ読むこと。App など共通の画面から import すると、
//    全ページで記事の一覧が読み込まれる（leaguru#25）。変換は vite.blog.ts
export type PostMeta = (typeof index)[number]

export const posts: PostMeta[] = index

export function getPost(slug: string): PostMeta | undefined {
  return posts.find((p) => p.slug === slug)
}

// 本文は記事ごとに別ファイル。開いた記事の分だけ読み込む
const bodies = import.meta.glob<string>('../../content/blog/*.md', { import: 'default' })
const loaded = new Map<string, string>()

/** 読み込み済みの本文。まだなら undefined */
export const getPostHtml = (slug: string): string | undefined => loaded.get(slug)

/** 本文を読み込む。無い記事なら何もしない */
export async function loadPostHtml(slug: string): Promise<void> {
  const load = bodies[`../../content/blog/${slug}.md`]
  if (load && !loaded.has(slug)) loaded.set(slug, await load())
}
