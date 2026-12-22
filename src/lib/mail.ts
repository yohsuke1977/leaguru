// メール送信の共通の入り口（leaguru#22）。
// Resend は送信に失敗しても例外を出さず { error } を返すだけなので、.catch では失敗に気づけない。
// 必ずここを通し、失敗はログに残して、結果を呼び出し側に返す
import type { CreateEmailOptions, Resend } from 'resend'

export type MailResult =
  | { ok: true }
  // retryable: 時間をおいてやり直せば送れる見込みがあるか
  | { ok: false; retryable: boolean; reason: string }

// やり直しても結果が変わらないのは、宛先や本文の形式の間違いだけ（400・422）。
// 通信エラー・混雑（429）・Resend 側の不調（5xx）のほか、キーの不具合（401・403）も、
// 運営が直せば次のやり直しで送れるので「やり直せる」に入れる
export function isRetryableStatus(status: number | null | undefined): boolean {
  return status !== 400 && status !== 422
}

export async function sendMail(resend: Pick<Resend, 'emails'>, what: string, options: CreateEmailOptions): Promise<MailResult> {
  let error: { name?: string; message?: string; statusCode?: number | null } | null
  try {
    error = (await resend.emails.send(options)).error
  } catch (err) {
    error = { name: 'exception', message: err instanceof Error ? err.message : String(err), statusCode: null }
  }
  if (!error) return { ok: true }
  const reason = `${error.statusCode ?? '通信エラー'} ${error.name ?? ''} ${error.message ?? ''}`.trim()
  console.error(`メール送信失敗（${what}）:`, reason)
  return { ok: false, retryable: isRetryableStatus(error.statusCode), reason }
}
