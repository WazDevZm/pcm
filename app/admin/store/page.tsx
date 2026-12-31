import { AdminPage } from '@/components/admin/kit'
import { MerchDesk } from '@/components/merch/MerchDesk'

export default function AdminStorePage() {
  return (
    <AdminPage title="Merch store" description="The Entrepreneurship Committee runs the store from its own dashboard. Leaders can make changes here too.">
      <MerchDesk />
    </AdminPage>
  )
}
