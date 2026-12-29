import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { isBlogReady, loadBlog, loadedBlog } from '../lib/blogLoader'

// ブログの一覧と記事。最初に開いたときは main.tsx が読み込みを済ませてから描くので、ここで待つのは画面内の移動のときだけ
export default function BlogRoute({ page }: { page: 'BlogListPage' | 'BlogPostPage' }) {
  const { pathname } = useLocation()
  const [, redraw] = useState(0)
  const ready = isBlogReady(pathname)

  useEffect(() => {
    if (ready) return
    let stale = false
    loadBlog(pathname).then(
      () => { if (!stale) redraw(n => n + 1) },
      // 公開し直すと前の版のファイルは消える。開き直せば新しい版（本文入りの HTML）が出る
      () => { if (!stale) location.reload() },
    )
    return () => { stale = true }
  }, [ready, pathname])

  const Page = ready ? loadedBlog()?.[page] : undefined
  return Page ? <Page /> : <div className="blog-wrap" style={{ minHeight: '100vh' }} aria-busy="true" />
}
