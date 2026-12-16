import { useQuery } from '@tanstack/react-query';
import { CATEGORIES, Category, Product } from '../data/catalog';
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
    queryFn: async () => {
      try {
        const url = parentsOnly ? 'categories?parentsOnly=true' : 'categories';
        const res = await api.get(url).json<{ categories: Category[] }>();
        return res.categories;
      } catch {
        return CATEGORIES;
      }
    },
  });
}

export function useCategoryDetailQuery(slug: string | undefined) {
  return useQuery({
    queryKey: ['category', slug],
    enabled: Boolean(slug),
    queryFn: async () => {
      try {
        const res = await api.get(`categories/${slug}`).json<{ category: Category }>();
        return res.category;
      } catch {
        const fallback = CATEGORIES.find((c) => c.slug === slug);
        if (!fallback) throw new Error('Category not found');
        return fallback;
      }
    },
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
