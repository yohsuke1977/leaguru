// vite.blog.ts がビルドのときに作る、記事の一覧（本文は入らない）
declare module 'virtual:blog-index' {
  const index: { slug: string; title: string; description: string; date: string; tags: string[] }[]
  export default index
}
