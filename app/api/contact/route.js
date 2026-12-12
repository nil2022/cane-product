import { neon } from '@neondatabase/serverless'

export const runtime = 'nodejs'
const topics = new Set(['Product question', 'Bulk orders', 'Stock Cane.', 'Events', 'Feedback'])
const reply = (status) => Response.json({ saved: status === 201 }, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request) {
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return reply(403)
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415)
  if (Number(request.headers.get('content-length')) > 12000) return reply(413)
  const body = await request.json().catch(() => null)
  if (!body || body.website) return reply(400)
  const [name, email, topic, message] = ['name', 'email', 'topic', 'message'].map(key => typeof body[key] === 'string' ? body[key].trim() : '')
  if (!name || name.length > 80 || email.length > 254 || !/^\S+@[^@\s]+\.[^@\s]+$/.test(email) || !topics.has(topic) || message.length < 5 || message.length > 1500) return reply(400)
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!connectionString) {
    console.error('Contact database connection is not configured')
    return reply(503)
  }
  try {
    const sql = neon(connectionString)
    const saved = await sql`
      INSERT INTO enquiries (name, email, topic, message)
      SELECT ${name}, ${email.toLowerCase()}, ${topic}, ${message}
      WHERE NOT EXISTS (
        SELECT 1 FROM enquiries
        WHERE email = ${email.toLowerCase()}
          AND created_at > now() - interval '1 minute'
      )
      RETURNING id
    `
    return reply(saved.length ? 201 : 429)
  } catch (error) {
    console.error('Could not save contact enquiry', error)
    return reply(503)
  }
}
