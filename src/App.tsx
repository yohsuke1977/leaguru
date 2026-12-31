import { useState, useEffect, useRef } from 'react'
import Icon from './components/Icon'
import './leaguru.css'
import { PLANS, PLAN_BY_KEY, isPlanKey, MIN_PRICE_LABEL, type PlanKey } from './lib/plans'
import { APPLY_DRAFT_KEY, APPLY_MAX } from './lib/applyInput'

const ACCENT = { accent: '#ef7f2c', accentSoft: '#fde7d4', accentDeep: '#c9601a', accentInk: '#ffffff' }

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const inView = (el: Element) => { const r = el.getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0 }
    const revealNow = (el: Element) => el.classList.add('in')
    requestAnimationFrame(() => { els.forEach(el => { if (inView(el)) revealNow(el) }) })
    const safety = setTimeout(() => { els.forEach(revealNow) }, 800)
    let io: IntersectionObserver | undefined
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { revealNow(e.target); io!.unobserve(e.target) } })
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' })
      els.forEach(el => io!.observe(el))
    }
    return () => { clearTimeout(safety); io?.disconnect() }
  }, [])
}

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => { document.body.style.overflow = menuOpen ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [menuOpen])
  const close = () => setMenuOpen(false)
  return (
    <header className={'nav' + (scrolled ? ' scrolled' : '')}>
      <div className="container nav-inner">
        <a className="brand" href="#top" onClick={close}>
          <svg className="brand-mark-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="36" height="36">
            <defs>
              <radialGradient id="nav-glow" cx="50%" cy="100%" r="60%">
                <stop offset="0%" stopColor="#ef7f2c" stopOpacity="0.55"/>
                <stop offset="100%" stopColor="#ef7f2c" stopOpacity="0"/>
              </radialGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="#0c1f3d"/>
            <rect width="64" height="64" rx="16" fill="url(#nav-glow)"/>
            <g transform="translate(14, 14) scale(1.5)">
              <circle cx="12" cy="12" r="9" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M5 8c4 2 10 2 14 0" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M5 16c4-2 10-2 14 0" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </g>
          </svg>
          <div className="brand-text"><span className="en">Leaguru</span><span className="jp">リーグル</span></div>
        </a>
        <nav className="nav-links">
          <a href="#features">機能</a>
          <a href="#usecases">利用シーン</a>
          <a href="#how">使い方</a>
          <a href="#pricing">料金</a>
          <a href="#faq">よくある質問</a>
          <a href="/blog">ブログ</a>
        </nav>
        <div className="nav-cta">
          <a className="btn btn-ghost desktop-only" href="/contact" style={{ padding: '10px 16px', fontSize: 13.5 }}>お問い合わせ</a>
          <a className="btn btn-primary desktop-only" href="#apply" style={{ padding: '10px 16px', fontSize: 13.5 }}>申し込む</a>
          <button className={'nav-burger' + (menuOpen ? ' open' : '')} aria-label={menuOpen ? 'メニューを閉じる' : 'メニューを開く'} aria-expanded={menuOpen} onClick={() => setMenuOpen(o => !o)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
      <div className={'mobile-menu' + (menuOpen ? ' open' : '')} aria-hidden={!menuOpen}>
        <div className="mobile-menu-inner">
          <nav className="mobile-nav">
            <a href="#features" onClick={close}>機能</a>
            <a href="#admin" onClick={close}>管理画面</a>
            <a href="#usecases" onClick={close}>利用シーン</a>
            <a href="#how" onClick={close}>使い方</a>
            <a href="#pricing" onClick={close}>料金</a>
            <a href="#news" onClick={close}>ニュース</a>
            <a href="#faq" onClick={close}>よくあるご質問</a>
            <a href="/blog" onClick={close}>ブログ</a>
            <a href="/contact" onClick={close}>お問い合わせ</a>
          </nav>
          <div className="mobile-cta">
            <a className="btn btn-primary btn-lg" href="#apply" onClick={close}>いますぐ申し込む <Icon name="arrow-right" size={16} /></a>
            <a className="btn btn-ghost btn-lg" href="/contact" onClick={close}>お問い合わせ</a>
          </div>
          <div className="mobile-foot"><small>年額 {MIN_PRICE_LABEL}〜(税込) · 追加料金なし</small></div>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top" data-layout="split">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy reveal">
            <span className="eyebrow">For Baseball Leagues</span>
            <h1 className="hero-title">リーグ運営を、<br />もっと<em>かんたん</em>に。</h1>
            <p className="hero-sub">順位表・成績・日程・お知らせ。<br />リーグの公式サイトが、今日から持てる。</p>
            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href="#apply">いますぐ申し込む <Icon name="arrow-right" size={18} /></a>
              <a className="btn btn-ghost btn-lg" href="https://demo.leaguru.jp" target="_blank" rel="noopener noreferrer"><Icon name="play" size={14} /> デモを見る</a>
            </div>
            <div className="hero-stats">
              <div className="hero-stat"><div className="num">{MIN_PRICE_LABEL}<small>〜/年</small></div><div className="lbl">規模に応じた年額料金</div></div>
              <div className="hero-stat"><div className="num">5<small>分</small></div><div className="lbl">開設までの時間</div></div>
              <div className="hero-stat"><div className="num">0<small>円</small></div><div className="lbl">初期・追加費用</div></div>
            </div>
          </div>
          <div className="hero-visual reveal">
            <div className="dash-wrap">
              <img
                src="/screenshots/front_boxed.png"
                alt="リーグ公式サイト プレビュー"
                style={{ width: '100%', borderRadius: 12, boxShadow: '0 24px 64px rgba(0,0,0,.22)', border: '1px solid rgba(0,0,0,.08)' }}
              />
              <div className="float-card notif">
                <div className="ic"><Icon name="bell" size={16} /></div>
                <div><div className="ttl">試合結果を更新</div><div className="sub">府中ブルーウェーブ 3 - 1 多摩川タイガース</div></div>
              </div>
              <div className="float-card score">
                <div className="ic b"><Icon name="trophy" size={16} /></div>
                <div><div className="ttl">首位 セントラル・スターズ</div><div className="sub">4勝0敗 · 勝点12</div></div>
                <div className="score-num">1位</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Features() {
  const items = [
    { ic: 'trophy',    title: '順位表',           desc: '勝敗を入力するだけで自動集計。常に最新の順位表が公開されます。', tag: '01' },
    { ic: 'calendar',  title: '日程管理',         desc: '試合日程はフォームから数クリックで登録・変更。変更内容はすぐ公式サイトへ反映されます。', tag: '02' },
    { ic: 'chart',     title: '成績管理',         desc: '打撃・投手成績は入力するだけ。個人ランキングも自動で表示。', tag: '03' },
    { ic: 'ball',      title: 'スコアブックをAIが読み取り', desc: '紙のスコアブックを撮るだけ。AIがスコアと打撃・投手成績を読み取って下書きにします。確かめて保存すれば、順位表と成績に反映されます。', tag: '04' },
    { ic: 'megaphone', title: 'お知らせ',         desc: 'ルール変更・雨天中止など、リーグからの連絡をウェブで一斉に発信できます。', tag: '05' },
    { ic: 'mobile',    title: 'スマホ対応',       desc: '選手・ご家族はスマホで順位や日程をいつでも確認できます。', tag: '06' },
    { ic: 'settings',  title: '管理画面',         desc: '専門知識は不要。普段使いのブラウザだけで運営いただけます。', tag: '07' },
    { ic: 'spark',     title: 'トーナメント対応', desc: '春季・秋季大会などのグループ予選＋決勝トーナメント表の管理もLeaguruひとつで完結。', tag: '08' },
    { ic: 'globe',     title: '独自ドメイン対応', desc: '既存のドメイン（例: sbl-kobe.com）をそのまま使えます。追加料金なし・設定はサポートが対応します。', tag: '09' },
  ]
  return (
    <section className="features" id="features">
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">Features</span>
          <h2 className="section-title">運営に必要なものを、ひとつに。</h2>
          <p className="section-lead">順位表から日程・成績・お知らせまで、リーグ運営に必要な機能を標準装備。別々のサービスを使い分ける必要はありません。</p>
        </div>
        <div className="feature-grid">
          {items.map((it, i) => (
            <div className="feature reveal" key={i} style={{ transitionDelay: `${i * 60}ms` }}>
              <span className="tag">{it.tag}</span>
              <div className="ic"><Icon name={it.ic} size={26} /></div>
              <h3>{it.title}</h3>
              <p>{it.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function TournamentShowcase() {
  const [tab, setTab] = useState<'bracket' | 'group'>('bracket')
  const points = [
    { ic: 'trophy', title: 'グループ予選＋決勝トーナメント表', desc: '予選のグループ戦から決勝の対戦表まで、ひとつの画面で管理。結果を入力するたびにリアルタイム更新されます。' },
    { ic: 'spark',  title: 'ウェブ抽選でその場で組み合わせ確定', desc: 'ボタンひとつでグループ分けを自動抽選。Excelやくじ引きは不要です。' },
    { ic: 'mobile', title: '参加チームがスマホで確認できる',     desc: '公式サイトURLをLINEで共有するだけ。選手・スタッフが試合状況を即座に確認できます。' },
  ]
  return (
    <section className="tournament-showcase" id="tournament">
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow" style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.8)' }}>
            <span style={{ background: 'rgba(255,255,255,0.6)' }} />Tournament
          </span>
          <h2 className="section-title" style={{ color: '#fff' }}>トーナメント大会にも、対応しています。</h2>
          <p className="section-lead" style={{ color: 'rgba(255,255,255,0.65)' }}>
            春季・秋季大会などのトーナメント運営もLeaguruひとつで完結。<br />
            グループ予選から決勝トーナメント表まで、自動で集計・公開します。
          </p>
        </div>

        <div className="ts-tabs reveal">
          <button className={'ts-tab' + (tab === 'bracket' ? ' active' : '')} onClick={() => setTab('bracket')}>決勝トーナメント表</button>
          <button className={'ts-tab' + (tab === 'group'   ? ' active' : '')} onClick={() => setTab('group')}>グループステージ</button>
        </div>

        <div className="ts-screen reveal">
          <div className="ts-browser-bar">
            <span className="ts-dot" /><span className="ts-dot" /><span className="ts-dot" />
            <span className="ts-url">demo.leaguru.jp / 2026年春季大会</span>
          </div>
          <img
            src={tab === 'bracket' ? '/screenshots/tournament_bracket.png' : '/screenshots/tournament_group.png'}
            alt={tab === 'bracket' ? '決勝トーナメント画面' : 'グループステージ画面'}
            className="ts-img"
          />
        </div>

        <div className="ts-points">
          {points.map((p, i) => (
            <div className="ts-point reveal" key={i} style={{ transitionDelay: `${i * 80}ms` }}>
              <div className="ts-point-ic"><Icon name={p.ic} size={22} /></div>
              <div><h4>{p.title}</h4><p>{p.desc}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function AdminShowcase() {
  const callouts = [
    { ic: 'ball',      title: 'スコアを入力するだけ', desc: '打数・安打・打点を入力すれば、個人成績ランキングも順位表も自動で更新されます。' },
    { ic: 'spark',     title: 'スコアブックを撮るだけ', desc: '紙のスコアブックを写真で撮ると、スコアと打撃・投手成績を読み取って下書きにします。確かめて保存するだけです。' },
    { ic: 'megaphone', title: 'お知らせを一斉発信',   desc: 'ルール変更や雨天中止など、リーグからの連絡を選手・ご家族にウェブで一斉発信できます。' },
    { ic: 'settings',  title: 'チーム管理者へ権限委譲', desc: '各チームの担当者に管理者権限を招待で付与。試合結果の入力を分担できます。リーグ管理者が承認するまで公開されません。' },
  ]
  return (
    <section className="admin-showcase" id="admin">
      <div className="container">
        <div className="section-head admin-showcase-head">
          <span className="eyebrow">Admin Preview</span>
          <h2 className="section-title">かんたんな管理画面で、すべて完結。</h2>
          <p className="section-lead">試合結果の入力からお知らせの発信まで、専門知識のいらない画面で運営できます。日々の運営にかかる時間を、できる限り短くする設計です。</p>
        </div>
        <div className="admin-showcase-mock">
          <img
            src="/screenshots/admin_game_input.png"
            alt="試合結果入力画面"
            style={{ width: '100%', borderRadius: 12, boxShadow: '0 24px 64px rgba(0,0,0,.22)', border: '1px solid rgba(0,0,0,.1)' }}
          />
        </div>
        <div className="admin-callouts">
          {callouts.map((c, i) => (
            <div className="admin-callout" key={i}>
              <div className="ic"><Icon name={c.ic} size={20} /></div>
              <div><h4>{c.title}</h4><p>{c.desc}</p></div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <a className="btn btn-ghost btn-lg" href="https://demo.leaguru.jp/admin/login" target="_blank" rel="noopener noreferrer">
            <Icon name="play" size={14} /> 管理画面デモを試す
          </a>
          <p style={{ fontSize: 13, color: 'var(--muted, #6b7280)', marginTop: 8 }}>登録不要。デモ用のリーグで、実際の管理画面を見られます。</p>
        </div>
      </div>
    </section>
  )
}

function LayoutShowcase() {
  const [active, setActive] = useState(0)
  const layouts = [
    { id: 'boxed',    label: 'ボックス型',   img: '/screenshots/front_boxed.png',    desc: '浮き上がるカードデザイン。モダンで見やすい構成。（Forest カラー）' },
    { id: 'standard', label: 'スタンダード', img: '/screenshots/front_standard.png', desc: 'シンプルで落ち着いた横広レイアウト。（Navy カラー）' },
    { id: 'fullwide', label: 'フルワイド',   img: '/screenshots/front_fullwide.png', desc: '斜めの大胆なヒーローとスクロールティッカー。（Crimson カラー）' },
    { id: 'sidebar',  label: 'サイドバー',   img: '/screenshots/front_sidebar.png',  desc: '左固定ナビで、選手がページを素早く移動できる。（Slate カラー）' },
  ]
  return (
    <section className="layout-showcase" id="layouts" style={{ background: 'var(--navy-900, #0a0f1e)', padding: '88px 0' }}>
      <div className="container">
        <div className="section-head reveal" style={{ marginBottom: 48 }}>
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>4 Layouts</span>
          <h2 className="section-title" style={{ color: '#fff' }}>デザインは4パターンから選択。</h2>
          <p className="section-lead" style={{ color: 'rgba(255,255,255,.55)' }}>管理画面からワンクリックで切り替え。配色もフォントも自由に変えられます。</p>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 32, flexWrap: 'wrap' }}>
          {layouts.map((l, i) => (
            <button
              key={l.id}
              onClick={() => setActive(i)}
              style={{
                padding: '8px 20px', borderRadius: 9999, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: 'none',
                background: active === i ? 'var(--accent)' : 'rgba(255,255,255,.1)',
                color: active === i ? '#fff' : 'rgba(255,255,255,.6)',
                transition: 'all .2s',
              }}
            >{l.label}</button>
          ))}
        </div>
        <div className="reveal" style={{ position: 'relative', maxWidth: 1100, margin: '0 auto' }}>
          <img
            key={layouts[active].img}
            src={layouts[active].img}
            alt={layouts[active].label}
            style={{
              width: '100%', borderRadius: 14,
              boxShadow: '0 32px 80px rgba(0,0,0,.5)',
              border: '1px solid rgba(255,255,255,.08)',
              display: 'block',
            }}
          />
          <div style={{
            position: 'absolute', bottom: 20, left: 20,
            background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(8px)',
            borderRadius: 10, padding: '10px 16px', color: '#fff',
          }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{layouts[active].label}</div>
            <div style={{ fontSize: 12, opacity: .7, marginTop: 2 }}>{layouts[active].desc}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ColorPresetShowcase() {
  const presets = [
    { img: '/screenshots/front_boxed.png',    label: 'Forest',  colors: ['#0c3020', '#1a6b3a', '#b8921a'] },
    { img: '/screenshots/front_standard.png', label: 'Navy',    colors: ['#0d1f3c', '#1a3d6b', '#c8102e'] },
    { img: '/screenshots/front_fullwide.png', label: 'Crimson', colors: ['#6b0000', '#a00000', '#f0e0c0'] },
    { img: '/screenshots/front_sidebar.png',  label: 'Slate',   colors: ['#1e2a38', '#2c4a62', '#3aad6e'] },
  ]
  return (
    <section style={{ background: '#f4f6fa', padding: '88px 0' }}>
      <div className="container">
        <div className="section-head reveal" style={{ marginBottom: 52 }}>
          <span className="eyebrow">Color & Style</span>
          <h2 className="section-title">チームカラーで、リーグの個性を出す。</h2>
          <p className="section-lead">6色プリセット収録 + カスタムカラー対応。フォントも3種類から選べます。<br />すべて管理画面からワンクリックで即時反映。</p>
        </div>

        {/* 4配色の比較サムネイル */}
        <div className="reveal" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 20,
          marginBottom: 56,
        }}>
          {presets.map(p => (
            <div key={p.label}>
              <img
                src={p.img}
                alt={p.label}
                style={{
                  width: '100%', borderRadius: 10,
                  boxShadow: '0 8px 24px rgba(0,0,0,.10)',
                  border: '1px solid rgba(0,0,0,.06)',
                  display: 'block',
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10 }}>
                {p.colors.map(c => (
                  <span key={c} style={{
                    width: 14, height: 14, borderRadius: '50%',
                    background: c, flexShrink: 0,
                    border: '1px solid rgba(0,0,0,.12)',
                  }} />
                ))}
                <span style={{ fontSize: 13, fontWeight: 600, color: '#444', marginLeft: 2 }}>{p.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 管理画面のカラー設定スクショ */}
        <div className="reveal" style={{ maxWidth: 880, margin: '0 auto', position: 'relative' }}>
          <img
            src="/screenshots/admin_colors.png"
            alt="管理画面のカラー・レイアウト設定"
            style={{
              width: '100%', borderRadius: 14,
              boxShadow: '0 16px 48px rgba(0,0,0,.12)',
              border: '1px solid rgba(0,0,0,.07)',
              display: 'block',
            }}
          />
          <div style={{
            position: 'absolute', bottom: 20, right: 20,
            background: 'rgba(10,15,30,.82)', backdropFilter: 'blur(8px)',
            borderRadius: 10, padding: '10px 18px', color: '#fff',
          }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>管理画面から設定→即公開</div>
            <div style={{ fontSize: 11, opacity: .65, marginTop: 2 }}>レイアウト・カラー・フォントをまとめて管理</div>
          </div>
        </div>
      </div>
    </section>
  )
}

function UseCases() {
  const cases = [
    { ic: 'team',   title: '草野球リーグ',         desc: '順位表・成績・日程を一か所にまとめて、LINEグループへの転記作業から解放されます。' },
    { ic: 'kids',   title: '少年野球リーグ',       desc: '保護者への試合日程の周知や、子どもの個人成績の公開が簡単に行えます。' },
    { ic: 'office', title: '社会人・企業内リーグ', desc: '参加者全員がスマホからリアルタイムで順位と結果を確認。Slackなどへの共有もURLひとつです。' },
    { ic: 'heart',  title: 'OB・サークルリーグ',  desc: '数チームの小規模リーグでも使いやすい価格設定。立ち上げから公開まで最短5分です。' },
  ]
  return (
    <section className="usecases" id="usecases">
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">Use Cases</span>
          <h2 className="section-title">こんなリーグに、ぴったりです。</h2>
          <p className="section-lead">草野球から少年野球、社会人リーグやOB会まで。規模や運営スタイルを問わず使えます。</p>
        </div>
        <div className="uc-grid">
          {cases.map((c, i) => (
            <div className="uc reveal" key={i} style={{ transitionDelay: `${i * 80}ms` }}>
              <div className="uc-illust"><Icon name={c.ic} size={26} /></div>
              <h3>{c.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.7, margin: 0 }}>{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { n: '01', ic: 'plus',     title: 'リーグを登録',     desc: 'リーグ名やチーム一覧を登録するだけ。フォームに沿って入力すれば最短5分で開設できます。' },
    { n: '02', ic: 'calendar', title: '試合結果を入力',   desc: '試合ごとにスコアと打撃・投手成績を入力します。順位表とランキングは自動で更新されます。' },
    { n: '03', ic: 'spark',    title: '公式サイトで公開', desc: 'あなたのリーグ専用のURLで、選手・ご家族・サポーターへすぐに情報を届けられます。' },
  ]
  return (
    <section className="how" id="how">
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">How it works</span>
          <h2 className="section-title">3ステップで、はじめられます。</h2>
          <p className="section-lead">複雑な設定や専門知識は必要ありません。お申し込みから公開まで、運営担当者おひとりで完結できます。</p>
        </div>
        <div className="steps">
          {steps.map((s, i) => (
            <div className="step reveal" key={i} style={{ transitionDelay: `${i * 100}ms` }}>
              <div className="ic"><Icon name={s.ic} size={36} stroke={1.4} /></div>
              <div className="step-num">STEP <span>{s.n}</span></div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* Testimonials — ユーザー獲得後に実際の声で復活。コードは memory/project_lp_hidden_sections.md に保存済み */

function Pricing({ onPick }: { onPick: (key: PlanKey) => void }) {
  const features = [
    '30日間無料トライアル', 'リーグ専用の公式サイト', '順位表・成績の自動集計', '試合日程・お知らせ機能',
    '管理画面', 'スマートフォン完全対応', 'メールサポート',
    '専用URL（◯◯.leaguru.jp）＋独自ドメイン対応', '年1回の機能アップデート',
  ]
  return (
    <section className="pricing" id="pricing">
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">Pricing</span>
          <h2 className="section-title">リーグの規模に合わせて、3プラン。</h2>
          <p className="section-lead">機能はどのプランも同じです。チーム数で料金が変わるだけ。追加料金・オプション課金は一切ありません。</p>
        </div>
        <div className="plan-grid reveal">
          {PLANS.map(plan => (
            <div className={'plan-tile' + (plan.key === 'small' ? ' plan-tile-pick' : '')} key={plan.key}>
              {plan.key === 'small' && <span className="plan-pick">草野球リーグに多い規模</span>}
              <div className="plan-teams">{plan.teamsLabel}</div>
              <div className="plan-price">{plan.priceLabel}<span className="per">/ 年</span></div>
              <div className="plan-tax">税込・1リーグあたり</div>
              <a className="btn btn-primary plan-cta" href="#apply" onClick={() => onPick(plan.key)}>このプランで申し込む</a>
            </div>
          ))}
        </div>
        <div className="price-card reveal">
          <h3>どのプランでも使える機能</h3>
          <div className="price-features">
            {features.map((f, i) => (
              <div className="price-feature" key={i}><span className="check"><Icon name="check" size={14} /></span>{f}</div>
            ))}
          </div>
          <a className="btn btn-primary btn-lg" href="#apply" style={{ minWidth: 240 }}>いますぐ申し込む <Icon name="arrow-right" size={18} /></a>
          <div className="form-note" style={{ marginTop: 18, color: 'var(--muted)' }}>
            <Icon name="lock" size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            30日間無料トライアル付き。お申し込み後、Stripeの安全な決済ページへご案内します
          </div>
        </div>
      </div>
    </section>
  )
}


function FAQ() {
  const items = [
    { q: '無料トライアルはありますか？', a: 'はい、30日間の無料トライアルをご用意しています。お申し込み時にクレジットカードを登録いただきますが、30日以内に解約いただければ費用は一切かかりません。トライアル期間中もすべての機能をお使いいただけます。' },
    { q: '専門的な知識は必要ですか？', a: 'いいえ、不要です。普段スマートフォンやパソコンをお使いの方であれば、どなたでもご利用いただけます。管理画面はフォームに沿って入力する形式で、HTMLやプログラミングの知識は一切必要ありません。' },
    { q: 'スマホから管理できますか？', a: 'はい、可能です。管理画面・公開サイトともにスマートフォンに完全対応しています。試合直後に、グラウンドからスマホでスコアを入力することもできます。' },
    { q: '途中で解約できますか？', a: 'はい、いつでも解約いただけます。年額制ですが、ご利用期間の残月分について日割りでのご返金には対応しておりませんので、その点のみご了承ください。' },
    { q: '独自ドメインは使えますか？', a: 'はい、対応しています。標準では ◯◯.leaguru.jp 形式の専用URLをご利用いただけます。すでにお持ちのドメイン（例: sbl-kobe.com）をお使いになりたい場合も、お申し込み後のセットアップ時にご相談ください。追加料金なしで設定いたします。' },
    { q: '複数のリーグを管理できますか？', a: '複数リーグを管理される場合は、リーグごとにお申し込みいただく形となります。連盟様向けに、複数リーグをまとめて管理できるプランも準備中です。お気軽にご相談ください。' },
  ]
  const [open, setOpen] = useState(0)
  return (
    <section className="faq" id="faq">
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">FAQ</span>
          <h2 className="section-title">よくあるご質問</h2>
          <p className="section-lead">お申し込み前によくいただくご質問をまとめました。こちらにないご質問は、お気軽にお問い合わせください。</p>
        </div>
        <div className="faq-list">
          {items.map((it, i) => (
            <div className={'faq-item reveal' + (open === i ? ' open' : '')} key={i} style={{ transitionDelay: `${i * 50}ms` }}>
              <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                <span className="q-mark">Q.</span>
                <span>{it.q}</span>
                <span className="toggle"><Icon name="plus" size={18} /></span>
              </button>
              <div className="faq-a"><div className="faq-a-inner">{it.a}</div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ContactCTA() {
  return (
    <section className="contact-cta" id="contact">
      <div className="container">
        <div className="contact-cta-inner reveal">
          <div>
            <span className="eyebrow">Contact</span>
            <h2>お問い合わせ</h2>
            <p>機能・料金・導入相談など、お気軽にお寄せください。<br />担当者より2営業日以内にご返信いたします。</p>
          </div>
          <a className="btn btn-primary btn-lg" href="/contact">
            お問い合わせフォームへ
            <Icon name="arrow-right" size={18} />
          </a>
        </div>
      </div>
    </section>
  )
}

type SlugStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'reserved' | 'error'

const EMPTY_DRAFT = { leagueName: '', contact: '', email: '', phone: '', slug: '', size: '' }

// 決済画面へ進む直前の入力。無い・壊れている・使えないときは空
function readDraft(): typeof EMPTY_DRAFT {
  try {
    const v = JSON.parse(sessionStorage.getItem(APPLY_DRAFT_KEY) || 'null') ?? {}
    return Object.fromEntries(Object.keys(EMPTY_DRAFT).map(k => [k, typeof v[k] === 'string' ? v[k] : ''])) as typeof EMPTY_DRAFT
  } catch { return EMPTY_DRAFT }
}

// size（選んだプラン）は料金表のボタンからも選べるので、親が持つ
function ApplicationForm({ size, onSize }: { size: string; onSize: (key: PlanKey) => void }) {
  const [form, setForm] = useState(() => {
    const d = readDraft()
    return { leagueName: d.leagueName, contact: d.contact, email: d.email, phone: d.phone, slug: d.slug }
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [slugStatus, setSlugStatus] = useState<SlugStatus>(form.slug ? 'checking' : 'idle')
  const slugTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // いま確かめている URL。返事が遅れて届いたとき、前に入れた URL の結果で表示を上書きしないため（#14）
  const slugLatest = useRef('')
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const onSlugChange = (raw: string) => {
    const v = raw.toLowerCase().replace(/[^a-z0-9-]/g, '')
    set('slug', v)
    slugLatest.current = v
    if (slugTimer.current) clearTimeout(slugTimer.current)
    if (!v) { setSlugStatus('idle'); return }
    if (!/^[a-z0-9][a-z0-9-]{1,18}[a-z0-9]$/.test(v)) { setSlugStatus('invalid'); return }
    setSlugStatus('checking')
    slugTimer.current = setTimeout(() => checkSlug(v), 600)
  }

  const checkSlug = async (v: string) => {
    // 通信やサーバーの失敗で「確認中...」のまま止まると、申込ボタンも押せないままになる（#14）
    let next: SlugStatus
    try {
      const res = await fetch(`/api/check-slug?slug=${encodeURIComponent(v)}`)
      if (!res.ok) throw new Error(`check-slug ${res.status}`)
      const { available, reason } = await res.json()
      next = available ? 'available' : (reason === 'reserved' ? 'reserved' : 'taken')
    } catch {
      next = 'error'
    }
    if (slugLatest.current === v) setSlugStatus(next)
  }

  // 決済画面から戻ってきたとき。復元した URL は、その間にほかの申込で使われたかもしれないので確かめ直す
  useEffect(() => {
    if (!form.slug) return
    // 描き直しで位置がずれるので、フォームの頭に合わせ直す
    if (location.hash === '#apply') document.getElementById('apply')?.scrollIntoView({ behavior: 'instant' })
    slugLatest.current = form.slug
    checkSlug(form.slug)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 開いたときの1回だけ
  }, [])

  // ブラウザの「戻る」で画面がそのまま復元されると「移動中...」のまま止まるので解除する
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setLoading(false) }
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  const slugMessage = {
    idle:      null,
    checking:  <span style={{ color: 'var(--muted)', fontSize: 12 }}>確認中...</span>,
    available: <span style={{ color: '#16a34a', fontSize: 12 }}>✓ 使用できます</span>,
    taken:     <span style={{ color: '#ef4444', fontSize: 12 }}>✗ すでに使われています</span>,
    invalid:   <span style={{ color: '#ef4444', fontSize: 12 }}>✗ 英数字・ハイフンのみ、3〜20文字</span>,
    reserved:  <span style={{ color: '#ef4444', fontSize: 12 }}>✗ このURLは使用できません</span>,
    error:     <span style={{ color: '#ef4444', fontSize: 12 }}>確認できませんでした。電波の良いところで入力し直してください</span>,
  }[slugStatus]

  // リーグ規模＝課金プラン。未選択のまま決済に進ませない
  // ボタンが押せない間は、ブラウザの「入力してください」も出ない。足りない項目を全部ここで知らせる（#26）
  const missing = [
    !form.leagueName.trim() && 'リーグ名',
    !form.contact.trim() && '担当者名',
    !form.email.trim() && 'メールアドレス',
    slugStatus !== 'available' && (!form.slug ? 'サイトURL' : slugStatus === 'checking' ? 'サイトURL（確認中）' : 'サイトURL（入れ直してください）'),
    !isPlanKey(size) && 'リーグ規模',
  ].filter((v): v is string => !!v)
  const canSubmit = !loading && missing.length === 0

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setLoading(true); setError('')
    // 流入元（index.html のスクリプトが着地時に sessionStorage へ保存）を申込に同送
    let attribution: Record<string, string> | null = null
    try { attribution = JSON.parse(sessionStorage.getItem('lg_attr') || 'null') } catch { /* 取れなくても申込は通す */ }
    ;(window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.('event', 'signup_submit', { page_path: location.pathname })
    // 電波が切れて送れないと fetch が例外になる。受け止めないとボタンが止まったままになる（#13）
    let res: Response
    try {
      res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, size, attribution }),
      })
    } catch {
      setError('通信に失敗しました。電波の良いところでもう一度お試しください。')
      setLoading(false)
      return
    }
    if (!res.ok) {
      // 受け口の言葉（URLが使えなくなった等）があればそれを出す
      const body = await res.json().catch(() => ({}))
      setError(body.error ?? 'エラーが発生しました。時間をおいて再度お試しください。')
      setLoading(false)
      return
    }
    const { url } = await res.json().catch(() => ({ url: null }))
    if (!url) {
      setError('通信に失敗しました。電波の良いところでもう一度お試しください。')
      setLoading(false)
      return
    }
    try { sessionStorage.setItem(APPLY_DRAFT_KEY, JSON.stringify({ ...form, size })) } catch { /* 保存できなくても申込は通す */ }
    window.location.href = url
  }
  return (
    <section className="form-section" id="apply">
      <div className="container">
        <div className="form-grid">
          <div className="form-info">
            <span className="eyebrow" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff' }}>
              <span style={{ background: '#fff' }} />Application
            </span>
            <h2 className="section-title" style={{ marginTop: 14 }}>お申し込み</h2>
            <p className="section-lead">フォーム送信後、そのまま決済画面へお進みください。決済完了と同時に、あなたのリーグサイトがご利用いただけます。</p>
            <div className="flow-steps">
              <div className="flow-step cur"><span className="n">1</span>お申し込み</div>
              <span className="flow-arrow">→</span>
              <div className="flow-step"><span className="n">2</span>決済(Stripe)</div>
              <span className="flow-arrow">→</span>
              <div className="flow-step"><span className="n">3</span>即日ご利用開始</div>
            </div>
            <ul>
              <li><span className="ic"><Icon name="check" size={12} /></span>決済完了と同時に管理画面が開設されます</li>
              <li><span className="ic"><Icon name="check" size={12} /></span>年額 {MIN_PRICE_LABEL}〜(税込)・追加料金一切なし</li>
              <li><span className="ic"><Icon name="check" size={12} /></span>クレジットカード/ Apple Pay / Google Pay 対応</li>
            </ul>
          </div>
          <div className="form-card">
            <form onSubmit={submit}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 }}>
                  <h3 style={{ margin: 0, fontSize: 18, color: 'var(--navy-900)' }}>申込フォーム</h3>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>年額 {MIN_PRICE_LABEL}〜(税込) · 30日間無料トライアル</span>
                </div>
                <div className="form-row"><label>リーグ名 <span className="req">必須</span></label><input type="text" required value={form.leagueName} onChange={e => set('leagueName', e.target.value)} maxLength={APPLY_MAX.leagueName} placeholder="例:多摩川草野球リーグ" /></div>
                <div className="form-row"><label>担当者名 <span className="req">必須</span></label><input type="text" required value={form.contact} onChange={e => set('contact', e.target.value)} maxLength={APPLY_MAX.contact} placeholder="例:山田 太郎" /></div>
                <div className="form-row"><label>メールアドレス <span className="req">必須</span></label><input type="email" required value={form.email} onChange={e => set('email', e.target.value)} maxLength={APPLY_MAX.email} placeholder="example@league.jp" />
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>管理画面のURLとログイン情報を、このアドレスにお送りします。</div>
                </div>
                <div className="form-row"><label>電話番号 <span className="opt">任意</span></label><input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} maxLength={APPLY_MAX.phone} placeholder="090-0000-0000" /></div>
                <div className="form-row">
                  <label>サイトURL <span className="req">必須</span></label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={e => onSlugChange(e.target.value)}
                      placeholder="例: tamagawa"
                      maxLength={20}
                      style={{ flex: 1, minWidth: 0 }}
                    />
                    <span style={{ fontSize: 13, color: 'var(--muted)', whiteSpace: 'nowrap' }}>.leaguru.jp</span>
                  </div>
                  <div style={{ marginTop: 4, minHeight: 18 }}>{slugMessage}</div>
                  {form.slug && slugStatus === 'available' && (
                    <div style={{ fontSize: 12, color: '#16a34a', marginTop: 2 }}>
                      公開URL: <strong>https://{form.slug}.leaguru.jp</strong>
                    </div>
                  )}
                </div>
                <div className="form-row">
                  <label>リーグ規模(チーム数) <span className="req">必須</span></label>
                  <div className="form-segments">
                    {PLANS.map(plan => (
                      <button type="button" key={plan.key} className={'form-seg' + (size === plan.key ? ' active' : '')} onClick={() => onSize(plan.key)}>
                        <div className="top">{plan.teamsLabel}</div>
                        <div>{plan.priceLabel}<span style={{ fontSize: 11, opacity: .7 }}>/年</span></div>
                      </button>
                    ))}
                  </div>
                  <p className="form-note" style={{ marginTop: 6 }}>
                    チーム数によって料金が変わります。途中でチームが減っても、その年の料金は変わりません。上限を超えて増える場合は上位プランへの変更が必要です（差額は残り期間の日割り）。
                  </p>
                </div>
                {error && <p style={{ color: '#ef4444', fontSize: 13, margin: '8px 0 0' }}>{error}</p>}
                {!loading && missing.length > 0 && (
                  <p className="form-missing" id="apply-missing" aria-live="polite">あと：{missing.join('・')}</p>
                )}
                <button type="submit" disabled={!canSubmit} aria-describedby={missing.length ? 'apply-missing' : undefined} className="btn btn-primary btn-lg form-submit">
                  {loading
                    ? '決済ページへ移動中...'
                    : isPlanKey(size)
                      ? `30日無料で試す → 決済へ進む(${PLAN_BY_KEY[size].priceLabel} / 年)`
                      : '30日無料で試す → 決済へ進む'}{!loading && <Icon name="arrow-right" size={18} />}
                </button>
                <p className="form-note"><Icon name="lock" size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />この後 Stripe の安全な決済画面へ遷移します</p>
                {/* 規約と自動更新の案内（leaguru#21）。入力中の内容が消えないよう別タブで開く。文を変えるときは api/checkout.ts（決済画面の案内）もそろえる */}
                <p className="form-note" style={{ lineHeight: 1.8, textAlign: 'left' }}>
                  30日間の無料お試しが終わると、ご登録のカードに初年度の年額を請求し、以降は1年ごとに自動で更新・請求します。お試し中に解約すれば料金はかかりません。お支払い後の返金は原則として承っておりません。
                </p>
                <p className="form-note" style={{ lineHeight: 1.8, textAlign: 'left' }}>
                  お申し込みにより、<a href="/terms" target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>利用規約</a>と<a href="/privacy" target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>プライバシーポリシー</a>に同意したものとみなします。<a href="/tokusho" target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>特定商取引法に基づく表記</a>
                </p>
              </form>
          </div>
        </div>
      </div>
    </section>
  )
}

function CTAStrip() {
  return (
    <section className="cta-strip">
      <div className="container">
        <h2>あなたのリーグの公式サイトを、今日から。</h2>
        <p>年額 {MIN_PRICE_LABEL}〜(税込)、30日間無料トライアル付き。まずはお気軽にご相談ください。</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a className="btn btn-primary btn-lg" href="#apply">いますぐ申し込む</a>
          <a className="btn btn-secondary btn-lg" href="/contact">お問い合わせ</a>
        </div>
      </div>
    </section>
  )
}

function EcosystemSection() {
  return (
    <section id="tools" style={{ background: '#f4f6fa', padding: '88px 0' }}>
      <div className="container">
        <div className="section-head reveal">
          <span className="eyebrow">For Your Teams</span>
          <h2 className="section-title">リーグだけでなく、チーム単位でも。</h2>
          <p className="section-lead">
            Leaguru はリーグ全体の運営を支えるサービスです。あわせて、所属チーム向けのツールも同じ作り手が用意しています。リーグに導入すれば、選手やチームにそのまま勧められます。
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, maxWidth: 760, margin: '0 auto' }}>
          <a className="feature reveal" href="https://ninepage.jp" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="ic"><Icon name="team" size={26} /></div>
            <h3>Ninepage <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-deep)' }}>無料</span></h3>
            <p>草野球チームの公式サイトが、無料でつくれる。ロゴ・選手一覧・写真・試合予定をまとめて、URLを配るだけ。</p>
            <span style={{ color: 'var(--accent-deep)', fontWeight: 600, fontSize: 14 }}>ninepage.jp →</span>
          </a>
          <a className="feature reveal" href="https://ninecut.app" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'inherit', transitionDelay: '60ms' }}>
            <div className="ic"><Icon name="play" size={26} /></div>
            <h3>NineCut</h3>
            <p>撮った試合動画に、プロ中継のようなスコア表示を後付け。草野球の記録が、ぐっと“作品”になります。</p>
            <span style={{ color: 'var(--accent-deep)', fontWeight: 600, fontSize: 14 }}>ninecut.app →</span>
          </a>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="foot">
      <div className="container">
        <div className="foot-grid">
          <div className="foot-brand">
            <div className="brand" style={{ marginBottom: 4 }}>
              <div className="brand-mark"><Icon name="ball" size={18} stroke={1.8} /></div>
              <div className="brand-text"><span className="en">Leaguru</span><span className="jp">リーグル</span></div>
            </div>
            <p>野球リーグの公式サイト作成・運営管理サービス。草野球から少年野球、社会人リーグまで、規模を問わずお使いいただけます。</p>
          </div>
          <div className="foot-col"><h4>サービス</h4><ul><li><a href="#features">機能一覧</a></li><li><a href="#pricing">料金</a></li><li><a href="/blog">ブログ</a></li></ul></div>
          <div className="foot-col"><h4>サポート</h4><ul><li><a href="/contact">お問い合わせ</a></li><li><a href="#faq">よくあるご質問</a></li><li><a href="#how">使い方</a></li></ul></div>
          <div className="foot-col"><h4>会社情報</h4><ul><li><a href="/operator">開発者について</a></li><li><a href="/terms">利用規約</a></li><li><a href="/privacy">プライバシーポリシー</a></li><li><a href="/tokusho">特定商取引法に基づく表記</a></li></ul></div>
        </div>
        <div className="foot-bottom">
          <small>© 2026 Leaguru. All rights reserved.</small>
          <small>Made with care for baseball leagues in Japan ⚾</small>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const [size, setSize] = useState(() => readDraft().size)
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--accent',      ACCENT.accent)
    root.style.setProperty('--accent-soft', ACCENT.accentSoft)
    root.style.setProperty('--accent-deep', ACCENT.accentDeep)
    root.style.setProperty('--accent-ink',  ACCENT.accentInk)
  }, [])
  useReveal()
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Features />
        <TournamentShowcase />
        <AdminShowcase />
        <LayoutShowcase />
        <ColorPresetShowcase />
        <UseCases />
        <HowItWorks />
        {/* <Testimonials /> — ユーザー獲得後に実際の声に差し替えて復活 */}
        <Pricing onPick={setSize} />
        {/* <News /> — コンテンツができたら復活 */}
        <FAQ />
        <ContactCTA />
        <ApplicationForm size={size} onSize={setSize} />
        <CTAStrip />
        <EcosystemSection />
      </main>
      <Footer />
    </>
  )
}
