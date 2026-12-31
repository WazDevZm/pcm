import { AdminPage } from '@/components/admin/kit'
import { RegisterForm } from '@/components/auth/RegisterForm'

export default function RegisterMemberPage() {
  return (
    <AdminPage title="Register a member" description="For students who sign up in person. They get their own account and appear in the directory.">
      <div className="max-w-2xl">
        <RegisterForm forSomeoneElse />
      </div>
    </AdminPage>
  )
}
