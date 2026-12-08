import { useQuery } from '@tanstack/react-query';
import { CATEGORIES, Category, Product, PRODUCTS } from '../data/catalog';
import { api } from '../lib/api';

export interface ProductsQueryParams {
  category?: string;
  q?: string;
  sort?: string;
  subcategories?: string[];
  brands?: string[];
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  trending?: boolean;
  page?: number;
  limit?: number;
}

export interface ProductsApiResponse {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('categories').json<{ categories: Category[] }>();
      return res.categories;
    },
    placeholderData: CATEGORIES,
  });
}

export function useProductsQuery(params: ProductsQueryParams = {}) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.category) searchParams.set('category', params.category);
      if (params.q) searchParams.set('q', params.q);
      if (params.sort) searchParams.set('sort', params.sort);
      if (params.subcategories?.length) {
        searchParams.set('subcategories', params.subcategories.join(','));
      }
      if (params.brands?.length) {
        searchParams.set('brands', params.brands.join(','));
      }
      if (params.maxPrice) searchParams.set('maxPrice', String(params.maxPrice));
      if (params.minRating) searchParams.set('minRating', String(params.minRating));
      if (params.inStock) searchParams.set('inStock', 'true');
      if (params.featured) searchParams.set('featured', 'true');
      if (params.bestSeller) searchParams.set('bestSeller', 'true');
      if (params.newArrival) searchParams.set('newArrival', 'true');
      if (params.trending) searchParams.set('trending', 'true');
      if (params.page) searchParams.set('page', String(params.page));
      if (params.limit) searchParams.set('limit', String(params.limit));

      return api.get('products', { searchParams }).json<ProductsApiResponse>();
    },
    placeholderData: (prev) =>
      prev ?? {
        products: PRODUCTS,
        total: PRODUCTS.length,
        page: 1,
        totalPages: 1,
      },
  });
}

export function useProductDetailQuery(slug: string | undefined) {
  return useQuery({
    queryKey: ['product', slug],
    enabled: Boolean(slug),
    queryFn: async () => {
      const res = await api.get(`products/${slug}`).json<{ product: Product }>();
      return res.product;
    },
    placeholderData: () => PRODUCTS.find((p) => p.slug === slug),
  });
}
