import { api } from './api';

export interface StockEntry {
  productId: number;
  quantity: number;
}

export const fetchStock = (): Promise<StockEntry[]> => api.get<StockEntry[]>('/stock');

export const updateStock = (productId: number, quantity: number): Promise<StockEntry> =>
  api.patch<StockEntry>(`/stock/${productId}`, { quantity });
