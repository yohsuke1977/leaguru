import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './AppRoutes.tsx'
import { isBlogPath, loadBlog } from './lib/blogLoader.ts'

const start = () => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>,
)

// ブログは要る分を読み終えてから描く。先に描くと、HTML に入っている本文が一瞬消える（leaguru#25）。
// 読み込めなかったときは何もしない（本文もリンクも HTML に入っているので、そのまま読める）
if (isBlogPath(location.pathname)) {
  loadBlog(location.pathname).then(start, e => console.error('ブログの読み込み失敗:', e))
} else {
  start()
}
