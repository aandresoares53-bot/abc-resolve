import Profile from '@/components/Profile'
import { requireAdmin } from '@/lib/auth'

export default async function Page() {
  return <Profile u={await requireAdmin()} />
}
