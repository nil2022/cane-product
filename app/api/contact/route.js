import { neon } from '@neondatabase/serverless'
import { createHash } from 'node:crypto'

export const runtime = 'nodejs'
const topics = new Set(['Product question', 'Bulk orders', 'Stock Cane.', 'Events', 'Feedback'])
const reply = (status, retryAfter = 0) => Response.json(
  { saved: status === 201, ...(status === 429 ? { retryAfter } : {}) },
  { status, headers: { 'Cache-Control': 'no-store', ...(status === 429 ? { 'Retry-After': String(retryAfter) } : {}) } }
)

export async function POST(request) {
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return reply(403)
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415)
  if (Number(request.headers.get('content-length')) > 12000) return reply(413)
  const body = await request.json().catch(() => null)
  if (!body) return reply(400)
  if (body.website) return reply(201)
  const [name, email, topic, message] = ['name', 'email', 'topic', 'message'].map(key => typeof body[key] === 'string' ? body[key].trim() : '')
  if (!name || name.length > 80 || email.length > 254 || !/^\S+@[^@\s]+\.[^@\s]+$/.test(email) || !topics.has(topic) || message.length < 5 || message.length > 1500) return reply(400)
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!connectionString) {
    console.error('Contact database connection is not configured')
    return reply(503)
  }
  try {
    const sql = neon(connectionString)
    const forwardedIp = process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for') : null
    const ip = forwardedIp?.split(',')[0]?.trim()
    const ipHash = ip ? createHash('sha256').update(ip).digest('hex') : null
    const result = await sql`
      SELECT saved, retry_after
      FROM save_contact_enquiry(${name}, ${email.toLowerCase()}, ${topic}, ${message}, ${ipHash})
    `
    return result[0]?.saved ? reply(201) : reply(429, Math.max(1, result[0]?.retry_after || 60))
  } catch (error) {
    console.error('Could not save contact enquiry', error)
    return reply(503)
  }
}
