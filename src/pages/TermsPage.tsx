import LegalLayout from './LegalLayout'
import { PLANS } from '../lib/plans'

export default function TermsPage() {
  return (
    <LegalLayout title="利用規約">
      <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 40 }}>最終更新日：2026年12月22日</p>

      <LegalSection title="第1条（適用）">
        <p>本規約は、Leaguru（以下「当サービス」）の利用に関する条件を定めるものです。ユーザーは本規約に同意したうえでサービスをご利用ください。</p>
      </LegalSection>

      <LegalSection title="第2条（利用登録）">
        <p>当サービスへの申し込みは、所定の申込フォームより行ってください。運営者が承認した時点で利用登録が完了します。運営者は、以下の場合に登録を拒否できます。</p>
        <ul>
          <li>申込内容に虚偽・誤記がある場合</li>
          <li>過去に本規約に違反したことがある場合</li>
          <li>その他、運営者が不適切と判断した場合</li>
        </ul>
      </LegalSection>

      <LegalSection title="第3条（料金および支払い）">
        <p>利用料金は、リーグの登録チーム数に応じた年額（税込）です。{PLANS.map(pl => `${pl.teamsLabel}は${pl.priceLabel}`).join('、')}。チーム数はご契約時点の数で判定します。契約期間中にチーム数が減っても当該年度の料金は変更されません。契約期間中にチーム数がプランの上限を超える場合は上位プランへの変更が必要となり、その際は残り期間分の差額を日割りで請求します。下位プランへの変更は更新時にのみ行い、更新時にはその時点のチーム数にもとづき料金を見直します。初回は30日間の無料トライアル期間を設けており、トライアル期間中は料金が発生しません。トライアル終了後、自動的に有料プランへ移行し、初年度の年額料金が請求されます。以降、契約は1年ごとに自動更新され、更新日に次の1年分の年額料金が請求されます。更新を希望しない場合は、更新日より前に管理画面から解約してください。決済はStripeを通じたクレジットカード払いにより行います。支払い完了後の返金は原則として承っておりませんが、当サービスの重大な瑕疵による場合はこの限りではありません。</p>
      </LegalSection>

      <LegalSection title="第4条（禁止事項）">
        <p>ユーザーは以下の行為を行ってはなりません。</p>
        <ul>
          <li>法令または公序良俗に違反する行為</li>
          <li>当サービスの運営を妨害する行為</li>
          <li>他のユーザーまたは第三者の権利を侵害する行為</li>
          <li>当サービスのリバースエンジニアリング・複製・改変</li>
          <li>その他、運営者が不適切と判断する行為</li>
        </ul>
      </LegalSection>

      <LegalSection title="第5条（サービスの変更・停止）">
        <p>運営者は、事前に通知することなく当サービスの内容を変更・停止することがあります。これによってユーザーに損害が生じた場合でも、運営者は責任を負いません。</p>
      </LegalSection>

      <LegalSection title="第6条（免責事項）">
        <p>当サービスは現状有姿で提供されます。運営者はサービスの完全性・正確性・有用性について保証しません。当サービスの利用によってユーザーに生じた損害について、運営者の故意または重過失による場合を除き責任を負いません。</p>
      </LegalSection>

      <LegalSection title="第7条（個人情報の取扱い）">
        <p>個人情報の取扱いについては、別途定める<a href="/privacy">プライバシーポリシー</a>に従います。</p>
      </LegalSection>

      <LegalSection title="第8条（規約の変更）">
        <p>運営者は必要に応じて本規約を変更できます。変更後の規約はサービス上に掲示した時点で効力を生じます。</p>
      </LegalSection>

      <LegalSection title="第9条（準拠法・管轄裁判所）">
        <p>本規約は日本法に準拠します。当サービスに関する紛争については、神戸地方裁判所を第一審の専属的合意管轄裁判所とします。</p>
      </LegalSection>
    </LegalLayout>
  )
}

function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 36 }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--navy-900)', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid var(--line)' }}>{title}</h2>
      <div style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.85 }}>{children}</div>
    </div>
  )
}
