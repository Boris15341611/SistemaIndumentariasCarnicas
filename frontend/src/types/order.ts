export type OrderStatus = 'pendiente' | 'confirmado' | 'entregado' | 'cancelado';

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: number;
  userId: number;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  total: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}
