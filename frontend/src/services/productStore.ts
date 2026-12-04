import { api } from './api';
import type { Product, ProductInput } from '../types/product';

export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">' +
      '<rect width="100%" height="100%" fill="#f3f4f6"/>' +
      '<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" ' +
      'font-family="sans-serif" font-size="24" fill="#9ca3af">Sin imagen</text>' +
      '</svg>',
  );

export const fetchProducts = (): Promise<Product[]> => api.get<Product[]>('/products');

export const createProduct = (input: ProductInput): Promise<Product> =>
  api.post<Product>('/products', input);

export const updateProduct = (id: number, input: ProductInput): Promise<Product> =>
  api.patch<Product>(`/products/${id}`, input);

export const deleteProduct = (id: number): Promise<{ ok: boolean }> =>
  api.delete<{ ok: boolean }>(`/products/${id}`);
