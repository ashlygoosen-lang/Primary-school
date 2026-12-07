import 'server-only'
import { jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'

const APP_SESSION = 'app-session'

export function createAppAuth(collection: 'users') {
  return {
    async login(email: string, password: string) {
      const payload = await getPayloadClient()
      const result = await payload.login({
        collection,
        data: { email, password },
        overrideAccess: false,
      })
      if (!result.token) throw new Error('The login session could not be created.')
      const store = await cookies()
      store.set(APP_SESSION, result.token, {
        httpOnly: true,
        maxAge: 60 * 60 * 4,
        path: '/',
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      })
      return result.user
    },
    async logout() {
      const store = await cookies()
      store.delete(APP_SESSION)
    },
    async currentUser() {
      const token = (await cookies()).get(APP_SESSION)?.value
      if (!token) return null
      const payload = await getPayloadClient()
      const cookieName = `${payload.config.cookiePrefix}-token`
      const authHeaders = new Headers({
        Authorization: `JWT ${token}`,
        Cookie: `${cookieName}=${token}`,
        'Sec-Fetch-Site': 'same-origin',
      })
      const { user } = await payload.auth({ headers: authHeaders })
      if (user?.collection === collection) return (user as { status?: string }).status === 'suspended' ? null : user

      // Compatibility fallback for the connected Payload beta runtime, which
      // currently does not resolve non-admin auth collection JWTs via auth().
      try {
        const verified = await jwtVerify(
          token,
          new TextEncoder().encode(payload.secret),
        )
        const { collection: tokenCollection, id, roles } = verified.payload
        if (
          tokenCollection !== collection ||
          typeof id !== 'string' ||
          !Array.isArray(roles)
        ) {
          return null
        }
        const provisionalUser = {
          id,
          collection,
          roles: roles.filter((role): role is string => typeof role === 'string'),
        }
        const profile = await payload.findByID({
          collection,
          id,
          overrideAccess: false,
          user: provisionalUser as never,
        })
        if (profile.status === 'suspended') return null
        return { ...profile, collection }
      } catch {
        return null
      }
    },
  }
}

export const appAuth = createAppAuth('users')
