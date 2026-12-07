import type { Payload } from 'payload'
import type { PortalRole } from '@/lib/portal'
export type Ctx = { payload: Payload; user: never; profile: { id: string | number; fullName?: string | null }; role: PortalRole; sp: Record<string, string | undefined> }
