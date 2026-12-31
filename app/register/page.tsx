import { AuthLayout } from '@/components/auth/AuthLayout'
import { RegisterForm } from '@/components/auth/RegisterForm'

export const metadata = { title: 'Join | CBU SDA PCM' }

export default function RegisterPage() {
  return (
    <AuthLayout wide title="Join the family" subtitle="Tell us who you are so we can look out for you on campus.">
      <RegisterForm />
    </AuthLayout>
  )
}
