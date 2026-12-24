import { useQuery } from '@tanstack/react-query';
import { Category, Product } from '../data/catalog';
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

export function useCategoriesQuery(parentsOnly = false) {
  return useQuery({
    queryKey: ['categories', parentsOnly ? 'parents' : 'all'],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const url = parentsOnly ? 'categories?parentsOnly=true' : 'categories';
      const res = await api.get(url).json<{ categories: Category[] }>();
      return res.categories;
    },
  });
}

export function useCategoryDetailQuery(slug: string | undefined) {
  return useQuery({
    queryKey: ['category', slug],
    enabled: Boolean(slug),
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const res = await api.get(`categories/${slug}`).json<{ category: Category }>();
      return res.category;
    },
  });
}

export function useProductsQuery(
  params: ProductsQueryParams = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ['products', params],
    enabled: options?.enabled ?? true,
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
    placeholderData: (prev) => prev,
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
  });
}
