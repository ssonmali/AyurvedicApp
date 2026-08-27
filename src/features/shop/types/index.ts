import {z} from 'zod';

export const productCategorySchema = z.enum([
  'churna',
  'oils',
  'tablets',
  'juices',
  'skincare',
  'haircare',
  'supplements',
]);
export type ProductCategory = z.infer<typeof productCategorySchema>;

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  brand: z.string(),
  category: productCategorySchema,
  price: z.number().nonnegative(),
  mrp: z.number().nonnegative(),
  rating: z.number().min(0).max(5),
  reviewCount: z.number().int().nonnegative(),
  inStock: z.boolean(),
  concerns: z.array(z.string()),
  imageUrl: z.string().nullable(),
  searchIndex: z.string(),
});
export type Product = z.infer<typeof productSchema>;

export interface CartLine {
  readonly productId: string;
  readonly name: string;
  readonly price: number;
  readonly quantity: number;
  readonly addedAt: number;
}

export type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

export interface ProductFilters {
  readonly query: string;
  readonly categories: readonly ProductCategory[];
  readonly brands: readonly string[];
  readonly concerns: readonly string[];
  readonly priceRange: readonly [number, number] | null;
  readonly inStockOnly: boolean;
  readonly minRating: number;
  readonly sortBy: SortOption;
}

export const DEFAULT_PRODUCT_FILTERS: ProductFilters = {
  query: '',
  categories: [],
  brands: [],
  concerns: [],
  priceRange: null,
  inStockOnly: false,
  minRating: 0,
  sortBy: 'relevance',
};

export interface CartTotals {
  readonly itemCount: number;
  readonly subtotal: number;
  readonly discount: number;
  readonly deliveryFee: number;
  readonly total: number;
}

export type OrderStatus = 'pending-sync' | 'confirmed' | 'failed';

export interface OrderLine {
  readonly productId: string;
  readonly name: string;
  readonly price: number;
  readonly quantity: number;
}

export interface Order {
  readonly id: string;
  /** Snapshot of what was bought, at the price paid — unlike the wishlist,
   *  an order must never re-price itself when the catalogue changes. */
  readonly lines: readonly OrderLine[];
  readonly totals: CartTotals;
  readonly placedAt: number;
  readonly status: OrderStatus;
}
