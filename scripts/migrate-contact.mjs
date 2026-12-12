import { readFileSync } from 'node:fs'
import nextEnv from '@next/env'
import { neon } from '@neondatabase/serverless'

nextEnv.loadEnvConfig(process.cwd())
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
if (!url) throw new Error('DATABASE_URL or POSTGRES_URL is required')
const sql = neon(url)

for (const name of ['001_create_enquiries.sql', '002_contact_rate_limit.sql']) {
  const source = readFileSync(new URL(`../db/${name}`, import.meta.url), 'utf8')
  const marker = 'CREATE OR REPLACE FUNCTION save_contact_enquiry('
  const functionStart = source.indexOf(marker)
  const prefix = functionStart < 0 ? source : source.slice(0, functionStart)
  for (const statement of prefix.split(';').map(part => part.trim()).filter(Boolean)) {
    await sql.query(statement)
  }
  if (functionStart >= 0) await sql.query(source.slice(functionStart).trim())
}

const rows = await sql.query("select to_regclass('public.enquiries') as enquiries, to_regclass('public.contact_attempts') as attempts, to_regprocedure('public.save_contact_enquiry(text,text,text,text,text)') as rate_function")
console.log(JSON.stringify({ enquiries: !!rows[0].enquiries, attempts: !!rows[0].attempts, rateFunction: !!rows[0].rate_function }))
