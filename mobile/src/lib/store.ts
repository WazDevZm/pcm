import { setProducts, type MerchCategory, type MerchColor, type MerchSize } from '@/data/merch';
import { ministryImage } from '@/data/images';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  long_description: string | null;
  category: MerchCategory;
  price_zmw: number;
  compare_at_price_zmw: number | null;
  images: string[];
  sizes: MerchSize[];
  colors: MerchColor[];
  badge: string | null;
  in_stock: boolean;
  featured: boolean;
};

/** Loads the products managed on the website (Admin → Merch). Keeps the current list if the database can't be reached. */
export async function loadProducts() {
  if (!isSupabaseConfigured) return;
  const { data, error } = await supabase
    .from('merch_products')
    .select('*')
    .eq('published', true)
    .order('sort_order')
    .order('created_at');
  if (error) return;
  setProducts(
    (data as ProductRow[]).map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description,
      longDescription: r.long_description ?? undefined,
      category: r.category,
      priceZmw: Number(r.price_zmw),
      compareAtPriceZmw: r.compare_at_price_zmw == null ? undefined : Number(r.compare_at_price_zmw),
      image: r.images[0] ?? ministryImage(0),
      images: r.images,
      sizes: r.sizes.length ? r.sizes : undefined,
      colors: r.colors.length ? r.colors : undefined,
      badge: r.badge ?? undefined,
      inStock: r.in_stock,
      featured: r.featured,
    }))
  );
}
