import config from '@payload-config'
import { timingSafeEqual } from 'node:crypto'
import { getPayload } from 'payload'

function matchesKey(provided: string | null, expected: string | undefined) {
  if (!provided || !expected) return false
  const actual = Buffer.from(provided)
  const secret = Buffer.from(`Bearer ${expected}`)
  return actual.length === secret.length && timingSafeEqual(actual, secret)
}

export async function POST(request: Request) {
  if (
    process.env.SDU_REHEARSAL !== '1' ||
    !matchesKey(request.headers.get('Authorization'), process.env.SDU_SMTP_PROBE_KEY)
  ) {
    return new Response(null, { status: 403 })
  }

  const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM_ADDRESS, SDU_SMTP_PROBE_TAG } = process.env
  if (
    SMTP_HOST !== 'mail.spacemail.com' ||
    SMTP_USER !== 'contact@sduinstitute.com' ||
    !SMTP_PASS ||
    SMTP_FROM_ADDRESS !== 'noreply@sduinstitute.com' ||
    !SDU_SMTP_PROBE_TAG?.match(/^[a-f0-9]{16}$/)
  ) {
    return Response.json({ accepted: false, code: 'SMTP_NOT_CONFIGURED' }, { status: 503 })
  }
  try {
    const payload = await getPayload({ config })
    const result = await payload.sendEmail({
      from: SMTP_FROM_ADDRESS,
      to: SMTP_USER,
      subject: `SDU SMTP rehearsal ${SDU_SMTP_PROBE_TAG}`,
      text: 'Synthetic delivery check from the protected SDU Institute Cloudflare rehearsal.',
    }) as { accepted?: string[] }
    const accepted = result.accepted?.includes(SMTP_USER) === true
    return Response.json({ accepted }, { status: accepted ? 200 : 502 })
  } catch (error) {
    const failure = error as { code?: string; command?: string; responseCode?: number }
    const connectionError = (!failure.command || failure.command === 'CONN') && error instanceof Error
      ? error.message.replaceAll(SMTP_PASS, '<redacted>').slice(0, 180)
      : undefined
    return Response.json({
      accepted: false,
      code: failure.code,
      command: failure.command,
      responseCode: failure.responseCode,
      connectionError,
    }, { status: 502 })
  }
}
