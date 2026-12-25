import { auth } from '@clerk/nextjs/server'
import App from '../page'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  await auth.protect()
  return <App />
}
