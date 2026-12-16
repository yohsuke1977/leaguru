import LegalLayout from './LegalLayout'
import { PLANS } from '../lib/plans'

export default function TokushoPage() {
  const rows: [string, React.ReactNode][] = [
    ['販売業者',         'Zen Works'],
    ['代表者',           '山下 陽介'],
    ['所在地',           '〒651-0084 兵庫県神戸市中央区磯辺通1丁目1番18号カサベラ国際プラザビル707号室'],
    ['電話番号',         <a href="/contact" style={{ color: 'inherit' }}>お問い合わせフォームよりご連絡ください</a>],
    ['メールアドレス',   <a href="mailto:support@leaguru.jp">support@leaguru.jp</a>],
    ['販売URL',          <a href="https://leaguru.jp">https://leaguru.jp</a>],
    ['販売価格',         'リーグの登録チーム数に応じた年額（すべて税込・1リーグあたり）。' +
                          PLANS.map(pl => `${pl.teamsLabel} ${pl.priceLabel}`).join(' / ') +
                          '。チーム数はご契約時点の数で判定し、契約期間中に減っても当該年度の料金は変わりません。上限を超えて増える場合は上位プランへの変更が必要で、残り期間分の差額を日割りで請求します。'],
    ['代金以外の費用',   '通信費・デバイス費用はお客様のご負担となります'],
    ['支払い方法',       'クレジットカード（Visa / Mastercard / American Express） / Apple Pay / Google Pay'],
    ['支払い時期',       'お申し込み時にクレジットカードを登録いただき、30日間の無料トライアル終了後に初年度の年額を請求します。以降は1年ごとに自動更新し、更新日に次の1年分を請求します。'],
    ['サービス提供時期', 'お申し込み後、即日ご利用いただけます（管理画面の開設をメールでお知らせします）'],
    ['返品・キャンセル', '無料トライアル期間中に解約された場合、料金は発生しません。デジタルコンテンツの性質上、決済完了後の返金は原則承っておりません。ただし当サービスの重大な瑕疵により正常にご利用いただけない場合はこの限りではありません。年度途中での解約の場合、残期間の日割り返金には対応しておりません。'],
    ['動作環境',         '最新版のGoogle Chrome / Safari / Firefox / Edge での動作を推奨します'],
  ]

  return (
    <LegalLayout title="特定商取引法に基づく表記">
      <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 40 }}>最終更新日：2026年12月17日</p>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} style={{ borderBottom: '1px solid var(--line)' }}>
              <th style={{
                textAlign: 'left', padding: '14px 16px 14px 0',
                width: 200, fontWeight: 600, color: 'var(--navy-900)',
                verticalAlign: 'top', whiteSpace: 'nowrap',
              }}>{label}</th>
              <td style={{ padding: '14px 0', color: 'var(--ink-2)', lineHeight: 1.7 }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </LegalLayout>
  )
}
