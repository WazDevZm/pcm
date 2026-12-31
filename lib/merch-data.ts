export type MerchCategory =
  | 'apparel'
  | 'drinkware'
  | 'stationery'
  | 'accessories'
  | 'bags'
  | 'gifts'

export type MerchSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'One Size'

export type MerchColor = {
  id: string
  name: string
  hex: string
}

export type MerchProduct = {
  id: string
  slug: string
  name: string
  description: string
  longDescription?: string
  category: MerchCategory
  priceZmw: number
  compareAtPriceZmw?: number
  image: string
  images?: string[]
  sizes?: MerchSize[]
  colors?: MerchColor[]
  badge?: string
  inStock: boolean
  featured?: boolean
}

export const APPAREL_SIZES: MerchSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export const APPAREL_COLORS: MerchColor[] = [
  { id: 'navy', name: 'Navy Blue', hex: '#0f2d6e' },
  { id: 'white', name: 'White', hex: '#f8fafc' },
  { id: 'black', name: 'Black', hex: '#0B0F12' },
  { id: 'maroon', name: 'Maroon', hex: '#7f1d1d' },
]

/** Placeholder photos until the Entrepreneurship Committee uploads pictures of the real items */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=1000&h=1000&fit=crop&q=75&fm=jpg`
export const isPlaceholderPhoto = (src: string) => src.startsWith('https://images.unsplash.com/')

/** Store hero */
export const MERCH_HERO_IMAGE = '/Slider/KCM_0799.jpg'

/** Starting catalogue: seeds the merch_products table (migration 008) and stands in when the database is offline */
export const MERCH_PRODUCTS: MerchProduct[] = [
  {
    id: 'pcm-tee-classic',
    slug: 'pcm-classic-tee',
    name: 'PCM Classic T-Shirt',
    description: 'Soft cotton tee with embroidered PCM logo. Everyday campus wear.',
    longDescription:
      'Our ministry tee is made from breathable cotton with a durable PCM logo print. Perfect for Sabbath, Bible study, and casual campus days. Machine washable.',
    category: 'apparel',
    priceZmw: 250,
    compareAtPriceZmw: 300,
    image: unsplash('1521572163474-6864f9cf17ab'),
    sizes: APPAREL_SIZES,
    colors: APPAREL_COLORS,
    badge: 'New',
    inStock: true,
    featured: true,
  },
  {
    id: 'pcm-hoodie',
    slug: 'pcm-hoodie',
    name: 'PCM Hoodie',
    description: 'Fleece-lined hoodie with front logo and kangaroo pocket.',
    longDescription:
      'Stay warm on cool Kitwe evenings with our premium hoodie. Features ribbed cuffs, adjustable drawstring, and bold PCM branding.',
    category: 'apparel',
    priceZmw: 450,
    image: unsplash('1620799140188-3b2a02fd9a77'),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { id: 'navy', name: 'Navy', hex: '#0f2d6e' },
      { id: 'black', name: 'Black', hex: '#0B0F12' },
    ],
    inStock: true,
    featured: true,
  },
  {
    id: 'pcm-polo',
    slug: 'pcm-polo-shirt',
    name: 'PCM Polo Shirt',
    description: 'Smart polo for outreach events and formal ministry occasions.',
    category: 'apparel',
    priceZmw: 320,
    image: unsplash('1671438118097-479e63198629'),
    sizes: APPAREL_SIZES,
    colors: [
      { id: 'navy', name: 'Navy', hex: '#0f2d6e' },
      { id: 'white', name: 'White', hex: '#f8fafc' },
    ],
    inStock: true,
  },
  {
    id: 'pcm-cap',
    slug: 'pcm-cap',
    name: 'PCM Embroidered Cap',
    description: 'Adjustable cap with embroidered logo. One size.',
    category: 'apparel',
    priceZmw: 180,
    image: unsplash('1588850561407-ed78c282e89b'),
    sizes: ['One Size'],
    colors: [
      { id: 'navy', name: 'Navy', hex: '#0f2d6e' },
      { id: 'black', name: 'Black', hex: '#0B0F12' },
    ],
    inStock: true,
  },
  {
    id: 'pcm-sweatshirt',
    slug: 'pcm-crew-sweatshirt',
    name: 'PCM Crew Sweatshirt',
    description: 'Mid-weight crew neck sweatshirt for cool season ministry.',
    category: 'apparel',
    priceZmw: 380,
    image: unsplash('1620799140408-edc6dcb6d633'),
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    inStock: true,
  },
  {
    id: 'water-bottle',
    slug: 'branded-water-bottle',
    name: 'Insulated Water Bottle',
    description: '750ml stainless bottle with PCM logo. Keeps drinks cold for hours.',
    category: 'drinkware',
    priceZmw: 145,
    image: unsplash('1602143407151-7111542de6e8'),
    inStock: true,
    featured: true,
  },
  {
    id: 'travel-mug',
    slug: 'pcm-travel-mug',
    name: 'PCM Travel Mug',
    description: 'Ceramic-lined travel mug with spill-resistant lid.',
    category: 'drinkware',
    priceZmw: 165,
    image: unsplash('1514228742587-6b1558fcca3d'),
    inStock: true,
  },
  {
    id: 'tote-bag',
    slug: 'canvas-tote-bag',
    name: 'Canvas Tote Bag',
    description: 'Heavy-duty tote for books, Bibles, and outreach materials.',
    category: 'bags',
    priceZmw: 150,
    image: unsplash('1544816155-12df9643f363'),
    inStock: true,
    featured: true,
  },
  {
    id: 'drawstring-bag',
    slug: 'drawstring-gym-bag',
    name: 'Drawstring Sport Bag',
    description: 'Lightweight bag for events, sports ministry, and giveaways.',
    category: 'bags',
    priceZmw: 95,
    image: unsplash('1553062407-98eeb64c6a62'),
    inStock: true,
  },
  {
    id: 'pen-set',
    slug: 'branded-pen-set',
    name: 'Branded Pen Set (3-pack)',
    description: 'Smooth-writing ballpoints with PCM logo barrel.',
    category: 'stationery',
    priceZmw: 45,
    image: unsplash('1585336261022-680e295ce3fe'),
    inStock: true,
  },
  {
    id: 'notebook',
    slug: 'ministry-notebook',
    name: 'Ministry Notebook A5',
    description: 'Lined 160-page notebook with matte PCM cover.',
    category: 'stationery',
    priceZmw: 85,
    image: unsplash('1531346878377-a5be20888e57'),
    inStock: true,
  },
  {
    id: 'journal',
    slug: 'prayer-journal',
    name: 'Prayer & Study Journal',
    description: 'Guided sections for prayers, sermon notes, and reflections.',
    category: 'stationery',
    priceZmw: 120,
    image: unsplash('1517842645767-c639042777db'),
    inStock: true,
  },
  {
    id: 'sticker-pack',
    slug: 'sticker-pack',
    name: 'PCM Sticker Pack',
    description: '12 vinyl stickers — logos, verses, and campus ministry themes.',
    category: 'gifts',
    priceZmw: 35,
    image: unsplash('1758548556741-3aafad028b25'),
    sizes: ['One Size'],
    inStock: true,
  },
  {
    id: 'wristband',
    slug: 'silicone-wristbands',
    name: 'Silicone Wristbands (5-pack)',
    description: 'Embossed PCM motto wristbands for outreach tables.',
    category: 'accessories',
    priceZmw: 40,
    image: unsplash('1671580704761-0158e63e9a99'),
    inStock: true,
  },
  {
    id: 'lanyard',
    slug: 'pcm-lanyard',
    name: 'PCM Lanyard + Card Holder',
    description: 'Breakaway lanyard with clear ID pouch. Event staff essential.',
    category: 'accessories',
    priceZmw: 55,
    image: unsplash('1783120947325-56ae2d32b98e'),
    inStock: true,
  },
  {
    id: 'pin-badge',
    slug: 'enamel-pin-badge',
    name: 'Enamel Pin Badge',
    description: 'Collectible enamel pin with PCM crest design.',
    category: 'gifts',
    priceZmw: 65,
    image: unsplash('1608147152875-b0eb0c53d491'),
    inStock: true,
  },
  {
    id: 'scarf',
    slug: 'ministry-scarf',
    name: 'Ministry Scarf',
    description: 'Soft woven scarf with subtle PCM stripe. Limited winter stock.',
    category: 'apparel',
    priceZmw: 220,
    compareAtPriceZmw: 280,
    image: unsplash('1609803384069-19f3e5a70e75'),
    sizes: ['One Size'],
    inStock: true,
  },
  {
    id: 'usb-drive',
    slug: 'branded-usb-drive',
    name: 'Branded USB Drive (32GB)',
    description: 'Pre-loaded with PCM resources, sermons folder, and event media kit.',
    category: 'gifts',
    priceZmw: 175,
    image: unsplash('1551818014-7c8ace9c1b5c'),
    inStock: false,
  },
]

export const MERCH_CATEGORIES: { id: MerchCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All products' },
  { id: 'apparel', label: 'Apparel' },
  { id: 'drinkware', label: 'Drinkware' },
  { id: 'bags', label: 'Bags' },
  { id: 'stationery', label: 'Stationery' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'gifts', label: 'Gifts' },
]

export const DELIVERY_FEE_ZMW = 50
export const FREE_DELIVERY_THRESHOLD_ZMW = 500

export function formatZmw(amount: number): string {
  return `K${Math.round(amount).toLocaleString('en-ZM')}`
}

export function getRelatedProducts(product: MerchProduct, all: MerchProduct[], limit = 4): MerchProduct[] {
  return all.filter((p) => p.category === product.category && p.id !== product.id && p.inStock).slice(0, limit)
}

export function generateOrderId(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `PCM-${date}-${rand}`
}
