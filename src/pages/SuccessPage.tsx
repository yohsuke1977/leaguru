import { useEffect, useState } from 'react'
import { APPLY_DRAFT_KEY } from '../lib/applyInput'

// 申込フォームに入れたアドレス。ログイン情報の送り先（決済画面では変えられないので、必ずこれと同じ）。
// 本人のブラウザの一時保存から読むだけなので、この URL を他人が開いても出ない。
// 読めないとき（再読み込みのあとなど）は空にして、一般的な文を出す
function appliedEmail(): string {
  try {
    const v = JSON.parse(sessionStorage.getItem(APPLY_DRAFT_KEY) || 'null')
    return typeof v?.email === 'string' ? v.email : ''
  } catch { return '' }
}

export default function SuccessPage() {
  const [email] = useState(appliedEmail) // 下で一時保存を消す前に読む
  // 申込が終わったので、フォームの一時保存（名前・連絡先）を消す
  useEffect(() => { try { sessionStorage.removeItem(APPLY_DRAFT_KEY) } catch { /* 使えない環境なら保存もされていない */ } }, [])
  return (
    <div style={{
      minHeight: '100vh', background: '#f4f6fa',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: '48px 40px', maxWidth: 480,
        width: '100%', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,.08)',
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', background: '#dcfce7',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px', fontSize: 32,
        }}>✓</div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#111', marginBottom: 12 }}>
          お申し込みありがとうございます！
        </h1>
        <p style={{ color: '#555', lineHeight: 1.8, marginBottom: 8 }}>
          お申し込みが完了しました。<br />
          {email
            ? <><strong style={{ color: '#111', overflowWrap: 'anywhere' }}>{email}</strong> に、管理画面のURLとログイン情報をお送りします。</>
            : <>ご登録のメールアドレスに、管理画面のURLとログイン情報をお送りします。</>}
        </p>
        <div style={{ background: '#f4f6fa', borderRadius: 8, padding: '14px 18px', margin: '20px 0', textAlign: 'left', color: '#444', fontSize: 13, lineHeight: 1.8 }}>
          <strong>メールは通常、数分で届きます。</strong><br />
          10分たっても届かないときは、迷惑メールのフォルダをご確認ください。見つからないときや、アドレスを間違えたときは、リーグ名を添えて <a href="mailto:support@leaguru.jp" style={{ color: '#1a6b3a', fontWeight: 700 }}>support@leaguru.jp</a> までご連絡ください。こちらでお直しします。
        </div>
        <p style={{ color: '#888', fontSize: 13, lineHeight: 1.8, marginBottom: 32 }}>
          30日間の無料トライアル期間中です。
        </p>
        <a href="/" style={{
          display: 'inline-block', background: '#1a6b3a', color: '#fff',
          borderRadius: 8, padding: '12px 32px', fontWeight: 700, fontSize: 15,
          textDecoration: 'none',
        }}>
          トップページへ戻る
        </a>
      </div>
    </div>
  )
}
