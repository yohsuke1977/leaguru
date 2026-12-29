type Blog = typeof import('../pages/blog')

let blog: Blog | null = null

/** 読み込み済みのブログのページ。まだなら null */
export const loadedBlog = (): Blog | null => blog

const slugOf = (pathname: string) => /^\/blog\/([^/]+)\/?$/.exec(pathname)?.[1]

export const isBlogPath = (pathname: string) => /^\/blog(\/|$)/.test(pathname)

/** そのページを描くのに要るもの（ページの部品と、記事ページなら本文）がそろっているか */
export function isBlogReady(pathname: string): boolean {
  const slug = slugOf(pathname)
  return !!blog && (!slug || blog.getPostHtml(slug) !== undefined || !blog.hasPost(slug))
}

/** 上の isBlogReady が true になるまで読み込む。失敗したら例外 */
export async function loadBlog(pathname: string): Promise<void> {
  blog ??= await import('../pages/blog')
  const slug = slugOf(pathname)
  if (slug) await blog.loadPostHtml(slug)
}
