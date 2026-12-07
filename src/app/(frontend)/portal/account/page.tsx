import { getPortal } from '@/lib/portal'
import { Account } from '../_sections/Admin'

export const dynamic = 'force-dynamic'
export default async function AccountPage() {
  const { profile } = await getPortal()
  return <Account forced={Boolean((profile as { mustChangePassword?: boolean }).mustChangePassword)} profile={profile as never} />
}
