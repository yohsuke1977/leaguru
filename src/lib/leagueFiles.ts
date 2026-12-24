/**
 * 停止から30日たったリーグの画像ファイルを消す段取り（api/cleanup.ts から使う・leaguru#23）。
 *
 * どのファイルがどのリーグのものかは、行に入っている URL が主な手がかりなので、**行より先に**消すこと
 * （行を先に消すと探せなくなる）。集めるのは次の2通り。
 *   1. 行（teams・team_photos・posts・site_settings）に入っている URL
 *   2. 名前にチーム番号・リーグ番号が入っているファイル（差し替え前の古い画像も拾える）
 *
 * 取り消せない操作なので、次のものは消さずに skipped で返す。
 *   - ほかのリーグの行が同じファイルを使っている
 *   - 名前の番号が、ほかのリーグ・ほかのチームのもの
 *
 * ⚠️ league-saas に画像の保存先を足したら、ここにも足すこと。
 */
import type { SupabaseClient } from '@supabase/supabase-js'

const BUCKETS = ['team-assets', 'post-images']
const PAGE = 1000
const CHUNK = 100

export type LeagueFile = { bucket: string; path: string }
export type LeagueFilePlan = { files: LeagueFile[]; skipped: (LeagueFile & { reason: string })[] }
export type FileDeletionResult = { ok: true; deleted: number } | { ok: false; deleted: number; error: string }

type Row = Record<string, unknown>
const keyOf = (f: LeagueFile) => `${f.bucket}/${f.path}`

/** 1000件で切れないよう最後まで読む。途中で失敗したら例外（少なく見積もったまま消さない） */
async function allRows(db: SupabaseClient, table: string, columns: string, order: string[]): Promise<Row[]> {
  const out: Row[] = []
  for (let from = 0; ; from += PAGE) {
    let q = db.from(table).select(columns)
    for (const c of order) q = q.order(c)
    const { data, error } = await q.range(from, from + PAGE - 1)
    if (error) throw new Error(`${table} の読み取りに失敗: ${error.message}`)
    out.push(...((data ?? []) as unknown as Row[]))
    if ((data ?? []).length < PAGE) return out
  }
}

/** 文字列や JSON の中から、自分の Supabase の対象の置き場を指す URL だけを取り出す */
export function filesInValue(value: unknown, supabaseUrl: string): LeagueFile[] {
  if (value == null) return []
  const text = typeof value === 'string' ? value : JSON.stringify(value)
  const host = new URL(supabaseUrl).host
  const out: LeagueFile[] = []
  for (const [raw] of text.matchAll(/https?:\/\/[^\s"'<>\\)]+/g)) {
    try {
      const url = new URL(raw)
      if (url.host !== host) continue
      const m = url.pathname.match(/^\/storage\/v1\/(?:object|render\/image)\/public\/([^/]+)\/(.+)$/)
      if (m && BUCKETS.includes(m[1])) out.push({ bucket: m[1], path: decodeURIComponent(m[2]) })
    } catch { /* URL として読めないものは対象外 */ }
  }
  return out
}

async function listDir(db: SupabaseClient, bucket: string, dir: string): Promise<LeagueFile[]> {
  const out: LeagueFile[] = []
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await db.storage.from(bucket).list(dir, { limit: PAGE, offset, sortBy: { column: 'name', order: 'asc' } })
    if (error) throw new Error(`画像の置き場 ${bucket}/${dir} の読み取りに失敗: ${error.message}`)
    // id が null のものはフォルダ
    out.push(...data.filter(f => f.id !== null).map(f => ({ bucket, path: `${dir}/${f.name}` })))
    if (data.length < PAGE) return out
  }
}

/** 名前に入っている番号から持ち主を調べる。番号の無い名前は 'unknown' */
function ownerByName(f: LeagueFile, leagueId: number, teamIds: Set<number>): 'own' | 'other' | 'unknown' {
  const league = f.path.match(/^(?:league|posts)\/(\d+)\//) ?? f.path.match(/^(?:logos|groups)\/new-(\d+)-/)
  if (league) return Number(league[1]) === leagueId ? 'own' : 'other'
  const team = f.path.match(/^team-photos\/(\d+)\//) ?? f.path.match(/^(?:logos|groups)\/(\d+)\.[^/]+$/)
  if (team) return teamIds.has(Number(team[1])) ? 'own' : 'other'
  return 'unknown'
}

/** 消すファイルを集める。読むだけで何も消さない */
export async function planLeagueFiles(db: SupabaseClient, supabaseUrl: string, leagueId: number): Promise<LeagueFilePlan> {
  const [teams, photos, posts, settings] = await Promise.all([
    allRows(db, 'teams', 'id, league_id, logo_url, group_photo_url, gallery_urls', ['id']),
    allRows(db, 'team_photos', 'id, team_id, image_url', ['id']),
    allRows(db, 'posts', 'id, league_id, image_url, body', ['id']),
    allRows(db, 'site_settings', 'league_id, key, value', ['league_id', 'key']),
  ])
  const teamIds = new Set(teams.filter(t => t.league_id === leagueId).map(t => t.id as number))

  const mine: LeagueFile[] = []
  const usedByOthers = new Set<string>()
  const collect = (own: boolean, ...values: unknown[]) => {
    for (const f of values.flatMap(v => filesInValue(v, supabaseUrl))) {
      if (own) mine.push(f)
      else usedByOthers.add(keyOf(f))
    }
  }
  for (const t of teams) collect(t.league_id === leagueId, t.logo_url, t.group_photo_url, t.gallery_urls)
  for (const p of photos) collect(teamIds.has(p.team_id as number), p.image_url)
  for (const p of posts) collect(p.league_id === leagueId, p.image_url, p.body)
  for (const s of settings) collect(s.league_id === leagueId, s.value)

  // 行から外れた古い画像も、名前の番号で拾う
  const listed = [
    ...await listDir(db, 'team-assets', 'logos'),
    ...await listDir(db, 'team-assets', 'groups'),
    ...await listDir(db, 'team-assets', `league/${leagueId}`),
    ...await listDir(db, 'post-images', `posts/${leagueId}`),
  ]
  for (const id of teamIds) listed.push(...await listDir(db, 'team-assets', `team-photos/${id}`))
  mine.push(...listed.filter(f => ownerByName(f, leagueId, teamIds) === 'own'))

  const plan: LeagueFilePlan = { files: [], skipped: [] }
  for (const f of new Map(mine.map(f => [keyOf(f), f])).values()) {
    if (usedByOthers.has(keyOf(f))) plan.skipped.push({ ...f, reason: 'ほかのリーグも使用中' })
    else if (ownerByName(f, leagueId, teamIds) === 'other') plan.skipped.push({ ...f, reason: '名前の番号がほかのリーグ・チームのもの' })
    else plan.files.push(f)
  }
  return plan
}

/** 集めたファイルを消す。失敗したらその場で止める（行を残せば、翌日の実行でやり直せる） */
export async function deleteLeagueFiles(db: SupabaseClient, files: LeagueFile[]): Promise<FileDeletionResult> {
  let deleted = 0
  for (const bucket of BUCKETS) {
    const paths = files.filter(f => f.bucket === bucket).map(f => f.path)
    for (let i = 0; i < paths.length; i += CHUNK) {
      const chunk = paths.slice(i, i + CHUNK)
      const { data, error } = await db.storage.from(bucket).remove(chunk)
      if (error) return { ok: false, deleted, error: `${bucket}: ${error.message}` }
      deleted += data.length
      // 消せなかったファイルはエラーにならず、結果に載らないだけ。もう無いのか、残っているのかを確かめる
      const gone = new Set(data.map(f => f.name))
      for (const path of chunk.filter(p => !gone.has(p))) {
        const { data: exists } = await db.storage.from(bucket).exists(path)
        if (exists) return { ok: false, deleted, error: `${bucket}/${path} が消えずに残っています` }
      }
    }
  }
  return { ok: true, deleted }
}
