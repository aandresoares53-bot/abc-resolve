import Profile from '@/components/Profile'
import { requireStudent } from '@/lib/auth'

export default async function Page() {
  return <Profile u={await requireStudent()} />
}
