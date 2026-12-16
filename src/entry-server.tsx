import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import AppRoutes from './AppRoutes.tsx'
import { posts, getPost } from './lib/posts.ts'

export { posts }
// 構造化データ（prerender の JSON-LD）の価格を plans.ts から取るため
import { PLANS } from './lib/plans'
export { PLANS }

// ビルド時プリレンダリング用。指定URLのHTML文字列を返す（ブラウザ不要）。
export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </StrictMode>,
  )
}

// 料金は plans.ts から（index.html に手で書いた「年額¥18,000」が改定後も全ページに残っていた・2026-12-15）
const lowestPrice = PLANS.reduce((a, b) => (b.price < a.price ? b : a)).priceLabel

// 固定ページ。ここに無いと index.html のトップ用のタイトル・説明文がそのまま使われる
const STATIC_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Leaguru — リーグ運営を、もっとかんたんに。',
    description: `草野球・少年野球リーグの公式サイトを作って運営できるサービス。順位表・日程・試合結果・個人成績・トーナメント表を自動で集計して公開します。年額${lowestPrice}から（チーム数で3段階）、30日間無料でお試しできます。`,
  },
  '/blog': {
    title: 'お役立ちブログ | Leaguru',
    description: '草野球リーグの運営者向けブログ。規約の作り方、日程の組み方、順位の決め方、審判やグラウンドの確保、会計やトラブル対応まで、20年リーグを運営してきた現場の実感から書いています。',
  },
  '/operator': {
    title: '開発者について | Leaguru',
    description: 'Leaguru を作っている開発者の紹介。草野球チーム「ガッタマーズ」代表で、神戸サタデーベースボールリーグ（SBL）の運営スタッフ。草野球歴20年以上の現場の経験から、リーグ運営の手間を減らすサービスを作っています。',
  },
  '/contact': {
    title: 'お問い合わせ | Leaguru',
    description: '野球リーグ向けの公式サイト作成・運営管理サービス Leaguru へのお問い合わせ。導入のご相談、料金、機能、データの移行など、お気軽にどうぞ。support@leaguru.jp でも受け付けています。2営業日以内にご返信します。',
  },
  '/tokusho': {
    title: '特定商取引法に基づく表記 | Leaguru',
    description: `Leaguru（野球リーグ向け公式サイト作成・運営管理サービス）の特定商取引法に基づく表記。販売業者、所在地、連絡先、販売価格（年額${lowestPrice}から・税込）、支払い方法と時期、サービス提供時期、キャンセルについて記載しています。`,
  },
  '/terms': {
    title: '利用規約 | Leaguru',
    description: 'Leaguru（野球リーグ向け公式サイト作成・運営管理サービス）の利用規約。利用登録、料金および支払い、禁止事項、サービスの変更・停止、免責事項、個人情報の取扱いなど、サービスを使う上での決まりを定めています。',
  },
  '/success': {
    title: 'お申し込みありがとうございます | Leaguru',
    description: 'Leaguru のお申し込みが完了しました。管理画面の開設準備が整い次第、登録メールアドレスへご連絡します。',
  },
  '/privacy': {
    title: 'プライバシーポリシー | Leaguru',
    description: 'Leaguru（野球リーグ向け公式サイト作成・運営管理サービス）のプライバシーポリシー。収集する情報、利用目的、第三者への提供、Cookie とアクセス解析、安全管理措置、開示・訂正・削除の請求について説明しています。',
  },
}

// ルートごとの <title> / description（プリレンダリングでheadに反映）
export function getMeta(url: string): { title: string; description: string } | null {
  if (STATIC_META[url]) return STATIC_META[url]
  if (url.startsWith('/blog/')) {
    const post = getPost(url.slice('/blog/'.length))
    if (post) return { title: `${post.title} | Leaguru`, description: post.description }
  }
  return null
}
