// ブログのページ一式。src/lib/blogLoader.ts から、必要になったときにだけ読み込む（leaguru#25）
import { getPost } from '../lib/posts'

export { default as BlogListPage } from './BlogListPage'
export { default as BlogPostPage } from './BlogPostPage'
export { loadPostHtml, getPostHtml } from '../lib/posts'
export const hasPost = (slug: string) => !!getPost(slug)
