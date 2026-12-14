export type Category = 'chai' | 'snacks' | 'specials'

export type Spice = 1 | 2 | 3

export interface Product {
  id: string
  no: string
  name: string
  hindi?: string
  price: number
  desc: string
  category: Category
  tags: string[]
  badge?: string
  spice?: Spice
}

export interface Station {
  id: string
  name: string
  full: string
  time: string
  platform: string
  note: string
  pick: string
  productId: string
}

export interface Testimonial {
  quote: string
  name: string
  meta: string
  initials: string
}

export interface Faq {
  q: string
  a: string
}

export interface CartItem {
  product: Product
  qty: number
}
