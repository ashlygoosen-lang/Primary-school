/** Creates the bucket if missing and restricts browser uploads (CORS) to APP_ORIGIN.  pnpm storage:init */
import { initBucket, storageConfig } from '../src/lib/storage'
if (!storageConfig()) throw new Error('Set S3_BUCKET, S3_ACCESS_KEY, S3_SECRET_KEY (and S3_ENDPOINT for non-AWS).')
const origin = process.env.APP_ORIGIN
if (!origin) throw new Error('Set APP_ORIGIN, e.g. https://school.example.com')
await initBucket(origin); console.log('Bucket ready; CORS limited to', origin); process.exit(0)
