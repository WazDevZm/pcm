'use client'

import { useState } from 'react'
import { MerchCallsAdmin } from '@/components/merch/MerchCallsAdmin'
import { OrdersQueue } from '@/components/merch/OrdersQueue'
import { StoreProducts } from '@/components/merch/StoreProducts'
import { StatusTabs } from '@/components/admin/kit'

const VIEWS = ['order calls', 'products', 'store orders'] as const

/** Everything the Entrepreneurship Committee needs to run merch, in one place */
export function MerchDesk() {
  const [view, setView] = useState<(typeof VIEWS)[number]>('order calls')
  return (
    <div>
      <StatusTabs options={VIEWS} value={view} onChange={setView} />
      {view === 'order calls' ? <MerchCallsAdmin /> : view === 'products' ? <StoreProducts /> : <OrdersQueue />}
    </div>
  )
}
