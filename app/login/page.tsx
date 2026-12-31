import { LoginForm } from '@/components/auth/LoginForm'
import { AuthLayout } from '@/components/auth/AuthLayout'

export const metadata = { title: 'Sign in | CBU SDA PCM' }

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  return (
    <AuthLayout title="Welcome back" subtitle="Good to see you again.">
      <LoginForm next={searchParams.next} />
    </AuthLayout>
  )
}
