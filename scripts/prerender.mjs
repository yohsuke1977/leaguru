// ビルド後プリレンダリング。
// dist/index.html（空の#root）を雛形に、各ルートをサーバーレンダリングして
// 本文込みの静的HTMLを書き出す。Googlebot に本文入りHTMLを返すのが目的。
// ブログ記事はページ別の <title>/description/canonical/OGP も差し込む。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const SITE = 'https://leaguru.jp'

const template = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8')
if (!template.includes('<div id="root"></div>')) {
  console.error('[prerender] dist/index.html に <div id="root"></div> が見つかりません。中止します。')
  process.exit(1)
}

const { render, getMeta, posts, PLANS } = await import(path.join(root, 'dist-server/entry-server.js'))

// 静的ルート ＋ ブログ記事を動的に追加
// /success（決済後の戻り先）も作る。検索には出さない（noindex・サイトマップに入れない）。
// 作らないと cleanUrls の下では受け皿が無く、Vercel の素の 404 になっていた（leaguru#20・6/13〜12/17）
const NOINDEX_ROUTES = new Set(['/success'])
const baseRoutes = ['/', '/operator', '/contact', '/blog', '/terms', '/privacy', '/tokusho', ...NOINDEX_ROUTES]
const blogRoutes = posts.map((p) => `/blog/${p.slug}`)
const routes = [...baseRoutes, ...blogRoutes]

const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')

// ============ GEO: JSON-LD (Schema.org) 注入 ============
const stripTags = (s) => String(s).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim()
// </script> 内で閉じられないよう < をエスケープしてJSONを埋め込む
const jsonLdTag = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`

const PUBLISHER = { '@type': 'Organization', name: 'Leaguru', url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/ogp.png` } }

// 記事HTML内の「## よくある質問」配下の h3(Q)+本文 を FAQPage にする
function extractFaq(postHtml) {
  const idx = postHtml.indexOf('よくある質問')
  if (idx === -1) return null
  const seg = postHtml.slice(idx)
  const qa = [...seg.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3|<h2|$)/g)]
  const mainEntity = qa
    .map((m) => ({
      '@type': 'Question',
      name: stripTags(m[1]).replace(/^Q[.．:：]?\s*/, ''),
      acceptedAnswer: { '@type': 'Answer', text: stripTags(m[2]) },
    }))
    .filter((q) => q.name && q.acceptedAnswer.text)
  return mainEntity.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity } : null
}

function buildJsonLd(url) {
  const tags = []
  if (url === '/') {
    tags.push(jsonLdTag({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Leaguru（リーグル）',
      applicationCategory: 'SportsApplication',
      operatingSystem: 'Web',
      description: '草野球・少年野球リーグ向けの公式サイト作成・運営管理サービス。順位表・日程・試合結果・個人成績・トーナメント表を自動集計/公開できる。',
      url: SITE,
      // 価格は src/lib/plans.ts から（手で書くと改定時に取り残される。2026-09-15改定後も18,000円のままだった）
      offers: {
        '@type': 'AggregateOffer', priceCurrency: 'JPY',
        lowPrice: String(Math.min(...PLANS.map(p => p.price))), highPrice: String(Math.max(...PLANS.map(p => p.price))),
        offerCount: String(PLANS.length),
        description: '年額（税込）・チーム数で3段階（' + PLANS.map(p => `${p.teamsLabel} ${p.priceLabel}`).join('／') + '）/ リーグ・30日間無料トライアル',
      },
      // index.html に手書きしていた JSON-LD（年額¥18,000のまま残っていた）から作者情報を引き継ぐ・2026-12-15
      author: { '@type': 'Person', name: '山下 陽介', sameAs: ['https://note.com/yohsuke_zw'] },
      publisher: PUBLISHER,
    }))
    tags.push(jsonLdTag({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Leaguru',
      url: SITE,
      logo: `${SITE}/ogp.png`,
      email: 'support@leaguru.jp',
      sameAs: ['https://x.com/leaguru_jp'],
    }))
    return tags.join('\n')
  }
  const post = posts.find((p) => `/blog/${p.slug}` === url)
  if (post) {
    tags.push(jsonLdTag({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.date,
      inLanguage: 'ja',
      mainEntityOfPage: `${SITE}/blog/${post.slug}`,
      author: { '@type': 'Person', name: 'ようすけ（Leaguru開発者・草野球リーグ運営20年）' },
      publisher: PUBLISHER,
    }))
    const faq = extractFaq(post.html)
    if (faq) tags.push(jsonLdTag(faq))
    return tags.join('\n')
  }
  return ''
}

function applyHead(html, url) {
  const canonical = url === '/' ? SITE : SITE + url
  html = html.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}" />`)
  html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${canonical}$2`)

  const meta = getMeta(url)
  if (meta) {
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escHtml(meta.title)}</title>`)
    const d = escAttr(meta.description)
    html = html.replace(/(<meta name="description" content=")[^"]*(")/, `$1${d}$2`)
    html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escAttr(meta.title)}$2`)
    html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${d}$2`)
    html = html.replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${escAttr(meta.title)}$2`)
    html = html.replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${d}$2`)
  }
  if (NOINDEX_ROUTES.has(url)) {
    html = html.replace('</head>', '<meta name="robots" content="noindex" />\n</head>')
    html = html.replace(/<link rel="canonical"[^>]*>\n?/, '')
  }
  // GEO: JSON-LD（トップ=SoftwareApplication+Organization / 記事=BlogPosting+FAQPage）
  const jsonLd = buildJsonLd(url)
  if (jsonLd) html = html.replace('</head>', `${jsonLd}\n</head>`)
  return html
}

const failed = []
for (const url of routes) {
  try {
    const appHtml = render(url)
    if (!appHtml) throw new Error('中身が空です（AppRoutes.tsx にルートが無い可能性）')
    let html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
    html = applyHead(html, url)
    const outPath = url === '/'
      ? path.join(root, 'dist/index.html')
      : path.join(root, 'dist', url.slice(1), 'index.html')
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, html)
    console.log(`[prerender] ✓ ${url} -> ${path.relative(root, outPath)} (${appHtml.length} bytes)`)
  } catch (err) {
    failed.push(url)
    console.error(`[prerender] ✗ ${url} 失敗:`, err)
  }
}

// 書き出せなかったページは本番で素の 404 になる（受け皿は無い）。1つでもあればビルドを止める。
// ビルドが失敗しても、いまの本番はそのまま残る（leaguru#27）
if (failed.length) {
  console.error(`[prerender] ${failed.length}ページを書き出せなかったため中止します:\n${failed.map((u) => `  ${u}`).join('\n')}`)
  process.exit(1)
}

// sitemap.xml を全ルートから自動生成
const sitemapEntries = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  { loc: '/blog', changefreq: 'weekly', priority: '0.8' },
  { loc: '/operator', changefreq: 'monthly', priority: '0.5' },
  { loc: '/contact', changefreq: 'monthly', priority: '0.7' },
  ...posts.map((p) => ({ loc: `/blog/${p.slug}`, changefreq: 'monthly', priority: '0.7', lastmod: p.date })),
  { loc: '/terms', changefreq: 'yearly', priority: '0.3' },
  { loc: '/privacy', changefreq: 'yearly', priority: '0.3' },
  { loc: '/tokusho', changefreq: 'yearly', priority: '0.3' },
]
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (e) =>
      `  <url>\n    <loc>${SITE}${e.loc}</loc>\n${e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>\n` : ''}    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
  )
  .join('\n')}
</urlset>
`
fs.writeFileSync(path.join(root, 'dist/sitemap.xml'), sitemap)
console.log(`[prerender] 完了: ${routes.length} ルート / sitemap ${sitemapEntries.length} URL`)
