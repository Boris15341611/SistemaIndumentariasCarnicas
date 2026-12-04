import { api } from './api';
import type { Order, OrderStatus } from '../types/order';

export interface CreateOrderInput {
  userId: number;
  items: Array<{ productId: number; quantity: number }>;
}

export const fetchOrders = (): Promise<Order[]> => api.get<Order[]>('/orders');

export const fetchOrdersByUser = (userId: number): Promise<Order[]> =>
  api.get<Order[]>(`/orders/user/${userId}`);

export const createOrder = (input: CreateOrderInput): Promise<Order> =>
  api.post<Order>('/orders', input);

export const updateOrderStatus = (id: number, status: OrderStatus): Promise<Order> =>
  api.patch<Order>(`/orders/${id}/status`, { status });

export const deleteOrder = (id: number): Promise<{ ok: boolean }> =>
  api.delete<{ ok: boolean }>(`/orders/${id}`);
