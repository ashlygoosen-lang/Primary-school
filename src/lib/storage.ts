import { CreateBucketCommand, DeleteObjectCommand, GetObjectCommand, HeadBucketCommand, HeadObjectCommand, PutBucketCorsCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

/** S3-compatible object storage (AWS S3, Cloudflare R2, Backblaze B2, MinIO, Wasabi…). The bucket MUST be private. */
export function storageConfig() {
  const bucket = process.env.S3_BUCKET, key = process.env.S3_ACCESS_KEY, secret = process.env.S3_SECRET_KEY
  return bucket && key && secret
    ? { bucket, endpoint: process.env.S3_ENDPOINT || undefined, region: process.env.S3_REGION || 'auto', key, secret, pathStyle: process.env.S3_FORCE_PATH_STYLE === 'true' }
    : null
}
let client: S3Client | null = null
export function s3(): S3Client {
  const c = storageConfig(); if (!c) throw new Error('Object storage is not configured (S3_BUCKET / S3_ACCESS_KEY / S3_SECRET_KEY).')
  return (client ??= new S3Client({ region: c.region, endpoint: c.endpoint, forcePathStyle: c.pathStyle, credentials: { accessKeyId: c.key, secretAccessKey: c.secret }, requestChecksumCalculation: 'WHEN_REQUIRED', responseChecksumValidation: 'WHEN_REQUIRED' }))
}
const bucket = () => storageConfig()!.bucket

/** Short-lived URL letting the browser upload ONE object of exactly `size` bytes with this content type. */
export const presignPut = (key: string, contentType: string, size: number, seconds = 900) =>
  getSignedUrl(s3(), new PutObjectCommand({ Bucket: bucket(), Key: key, ContentType: contentType, ContentLength: size }), { expiresIn: seconds, unhoistableHeaders: new Set(['content-length']) })
export const headObject = (key: string) => s3().send(new HeadObjectCommand({ Bucket: bucket(), Key: key })).then((r) => ({ size: Number(r.ContentLength ?? 0), type: r.ContentType ?? '' })).catch(() => null)
export const getObject = (key: string, range?: string) => s3().send(new GetObjectCommand({ Bucket: bucket(), Key: key, Range: range }))
export const deleteObject = (key: string) => s3().send(new DeleteObjectCommand({ Bucket: bucket(), Key: key })).catch(() => null)
export const putObject = (key: string, body: Buffer | Uint8Array | import('node:stream').Readable, contentType: string, cache = 'private, max-age=3600') =>
  s3().send(new PutObjectCommand({ Bucket: bucket(), Key: key, Body: body as never, ContentType: contentType, CacheControl: cache }))

/** Create the bucket if needed and allow browser uploads from the app origin only. */
export async function initBucket(appOrigin: string) {
  const c = s3()
  try { await c.send(new HeadBucketCommand({ Bucket: bucket() })) } catch { await c.send(new CreateBucketCommand({ Bucket: bucket() })) }
  await c.send(new PutBucketCorsCommand({ Bucket: bucket(), CORSConfiguration: { CORSRules: [{ AllowedOrigins: [appOrigin], AllowedMethods: ['PUT'], AllowedHeaders: ['*'], MaxAgeSeconds: 3000 }] } }))
}
