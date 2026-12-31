import { cache } from 'react'
import { notFound } from 'next/navigation'
import { MerchProductDetail } from '@/components/merch/MerchProductDetail'
import { getStoreProducts } from '@/lib/data/merch'
import { createServerSupabase } from '@/lib/supabase-server'

type Props = { params: { slug: string } }

export const revalidate = 60
/** Product pages are built on first visit, so new products work straight away */
export const generateStaticParams = () => []

const products = cache(() => getStoreProducts(createServerSupabase()))

export async function generateMetadata({ params }: Props) {
  const product = (await products()).find((p) => p.slug === params.slug)
  return product
    ? { title: `${product.name} | PCM Merch Store`, description: product.description }
    : { title: 'Product not found' }
}

export default async function MerchProductPage({ params }: Props) {
  const all = await products()
  const product = all.find((p) => p.slug === params.slug)
  if (!product) notFound()
  return <MerchProductDetail product={product} all={all} />
}
