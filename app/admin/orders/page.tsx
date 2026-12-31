import { AdminPage } from '@/components/admin/kit'
import { OrdersQueue } from '@/components/merch/OrdersQueue'

export default function AdminOrdersPage() {
  return (
    <AdminPage title="Merch orders" description="Pay on collection: confirm the order, mark it ready when it can be picked up, then collected.">
      <OrdersQueue />
    </AdminPage>
  )
}
