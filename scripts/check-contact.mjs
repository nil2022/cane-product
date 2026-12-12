import { randomUUID } from 'node:crypto'
import nextEnv from '@next/env'
import { neon } from '@neondatabase/serverless'
import { POST } from '../app/api/contact/route.js'

nextEnv.loadEnvConfig(process.cwd())
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
if (!url) throw new Error('DATABASE_URL or POSTGRES_URL is required')
const sql = neon(url)
const email = `contact-check-${randomUUID()}@example.invalid`
const ipEmails = Array.from({ length: 6 }, () => `contact-check-${randomUUID()}@example.invalid`)
const body = { name: 'Contact check', email, topic: 'Feedback', message: 'Checking the contact form rate limit.' }
const originalVercel = process.env.VERCEL

async function submit(data, headers = {}) {
  const request = new Request('http://localhost/api/contact', {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(data),
  })
  return POST(request)
}

try {
  const statuses = []
  for (let attempt = 0; attempt < 4; attempt++) statuses.push((await submit(body)).status)
  const honeypot = await submit({ ...body, website: 'https://example.invalid' })
  const rows = await sql`SELECT count(*)::integer AS count FROM enquiries WHERE email = ${email}`
  if (statuses.join(',') !== '201,201,201,429' || honeypot.status !== 201 || rows[0].count !== 3) {
    throw new Error(`Unexpected contact results: ${statuses.join(',')}, honeypot ${honeypot.status}, rows ${rows[0].count}`)
  }
  process.env.VERCEL = '1'
  const ipStatuses = []
  for (const ipEmail of ipEmails) {
    ipStatuses.push((await submit({ ...body, email: ipEmail }, { 'x-vercel-forwarded-for': '192.0.2.123' })).status)
  }
  if (ipStatuses.join(',') !== '201,201,201,201,201,429') {
    throw new Error(`Unexpected IP limit results: ${ipStatuses.join(',')}`)
  }
  console.log('Contact save, sliding email and IP limits, and honeypot checks passed')
} finally {
  if (originalVercel === undefined) delete process.env.VERCEL
  else process.env.VERCEL = originalVercel
  for (const testEmail of [email, ...ipEmails]) {
    await sql`DELETE FROM contact_attempts WHERE email = ${testEmail}`
    await sql`DELETE FROM enquiries WHERE email = ${testEmail}`
  }
}
