import { MerchStore } from '@/components/merch/MerchStore'
import { getOpenCalls } from '@/lib/data/merch-calls'
import { getStoreProducts } from '@/lib/data/merch'
import { createServerSupabase } from '@/lib/supabase-server'

/** Dashboard changes reach the store within a minute */
export const revalidate = 60

export default async function MerchPage() {
  const client = createServerSupabase()
  const [products, calls] = await Promise.all([getStoreProducts(client), getOpenCalls(client)])
  return <MerchStore products={products} calls={calls} />
}
