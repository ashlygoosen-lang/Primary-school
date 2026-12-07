import 'server-only'
import { randomInt } from 'node:crypto'

const SET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
/** Cryptographically random temporary password (no look-alike characters), always 14 chars with mixed classes. */
export function tempPassword(): string {
  const pick = (s: string) => s[randomInt(s.length)]
  const chars = [pick('ABCDEFGHJKLMNPQRSTUVWXYZ'), pick('abcdefghijkmnpqrstuvwxyz'), pick('23456789')]
  while (chars.length < 14) chars.push(pick(SET))
  for (let i = chars.length - 1; i > 0; i--) { const j = randomInt(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]] }
  return chars.join('')
}
