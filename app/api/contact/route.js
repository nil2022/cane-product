import { mkdir, appendFile } from 'node:fs/promises'
import { join } from 'node:path'

export const runtime = 'nodejs'
const topics = new Set(['Product question', 'Bulk orders', 'Stock Cane.', 'Events', 'Feedback'])
const recent = new Map()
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
  const key = email.toLowerCase()
  if (Date.now() - (recent.get(key) || 0) < 60000) return reply(429)
  try {
    const dir = join(process.cwd(), 'data')
    await mkdir(dir, { recursive: true })
    await appendFile(join(dir, 'enquiries.jsonl'), JSON.stringify({ name, email: key, topic, message, createdAt: new Date().toISOString() }) + '\n')
    recent.set(key, Date.now())
    return reply(201)
  } catch { return reply(503) }
}
