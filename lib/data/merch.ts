/** Merch products: the public store reads them, the Entrepreneurship Committee and leaders manage them (migration 008). */
import type { SupabaseClient } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { MERCH_PRODUCTS, type MerchCategory, type MerchColor, type MerchProduct, type MerchSize } from '@/lib/merch-data'

export interface ProductRow {
  id: string
  slug: string
  name: string
  description: string
  long_description: string | null
  category: MerchCategory
  price_zmw: number
  compare_at_price_zmw: number | null
  images: string[]
  sizes: MerchSize[]
  colors: MerchColor[]
  badge: string | null
  in_stock: boolean
  featured: boolean
  published: boolean
  sort_order: number
}
export type ProductInput = Omit<ProductRow, 'id' | 'slug' | 'sort_order'>

const toProduct = (r: ProductRow): MerchProduct => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  description: r.description,
  longDescription: r.long_description ?? undefined,
  category: r.category,
  priceZmw: Number(r.price_zmw),
  compareAtPriceZmw: r.compare_at_price_zmw == null ? undefined : Number(r.compare_at_price_zmw),
  image: r.images[0] ?? '',
  images: r.images,
  sizes: r.sizes.length ? r.sizes : undefined,
  colors: r.colors.length ? r.colors : undefined,
  badge: r.badge ?? undefined,
  inStock: r.in_stock,
  featured: r.featured,
})

/** Published products. The starting catalogue stands in only when the database can't be read, never when the store is empty. */
export async function getStoreProducts(client: SupabaseClient | null): Promise<MerchProduct[]> {
  if (!client) return MERCH_PRODUCTS
  try {
    const { data, error } = await client.from('merch_products').select('*').eq('published', true).order('sort_order').order('created_at')
    return error ? MERCH_PRODUCTS : (data as ProductRow[]).map(toProduct)
  } catch {
    return MERCH_PRODUCTS
  }
}

function db() {
  if (!supabase) throw new Error('The database is not connected.')
  return supabase
}

const friendly = (message: string) =>
  /row-level security/i.test(message)
    ? 'Only the Entrepreneurship Committee and PCM leaders can change the store.'
    : /merch_products.*(schema cache|does not exist)/i.test(message)
      ? 'The store isn’t set up in the database yet. Ask the developer to run migration 008.'
      : /compare_at/i.test(message)
        ? 'The old price must be higher than the price.'
        : message

export async function listProducts(): Promise<ProductRow[]> {
  const { data, error } = await db().from('merch_products').select('*').order('sort_order').order('created_at')
  if (error) throw new Error(friendly(error.message))
  return data as ProductRow[]
}

const slugify = (name: string) =>
  name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100) || 'product'

export async function createProduct(input: ProductInput) {
  const base = slugify(input.name)
  // A second product with the same name gets a short ending so its link stays unique
  for (const slug of [base, `${base}-${Date.now().toString(36)}`]) {
    const { error } = await db().from('merch_products').insert({ ...input, slug, sort_order: Math.floor(Date.now() / 1000) - 1_700_000_000 })
    if (!error) return
    if (error.code !== '23505') throw new Error(friendly(error.message))
  }
  throw new Error('A product with this name already exists.')
}

/** Row-level security silently skips rows you may not change, so ask for the row back to be sure it was saved */
export async function updateProduct(id: string, changes: Partial<ProductInput>) {
  const { data, error } = await db().from('merch_products').update(changes).eq('id', id).select('id')
  if (error) throw new Error(friendly(error.message))
  if (!data.length) throw new Error('That change was not saved. The product may have been deleted, or you may not have access.')
}

export async function deleteProduct(id: string) {
  const { data, error } = await db().from('merch_products').delete().eq('id', id).select('id')
  if (error) throw new Error(friendly(error.message))
  if (!data.length) throw new Error('That product was not deleted.')
}

/** Clears uploaded files no product uses any more. Photos hosted elsewhere (such as Unsplash) are left alone. */
export async function deleteUploadedPhotos(urls: string[]) {
  const paths = urls.map((u) => u.split('/storage/v1/object/public/media/')[1]).filter((p) => p?.startsWith('merch/'))
  if (paths.length) await db().storage.from('media').remove(paths.map(decodeURIComponent))
}
