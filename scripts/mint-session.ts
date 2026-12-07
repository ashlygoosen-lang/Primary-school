import { getPayload } from 'payload'
import config from '@payload-config'
const payload = await getPayload({ config: await config })
const out: Record<string, string> = {}
for (const email of process.argv.slice(2)) {
  const r = await payload.login({ collection: 'users', data: { email, password: process.env.SEED_PASSWORD! } })
  out[email] = r.token!
}
console.log('TOKENS=' + JSON.stringify(out))
process.exit(0)
