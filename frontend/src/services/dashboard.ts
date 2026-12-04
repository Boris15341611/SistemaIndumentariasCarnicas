import type { Order, OrderStatus } from '../types/order';
import type { Product } from '../types/product';

export type SalesPeriod = 7 | 30;

export interface DailySale {
  key: string;
  date: Date;
  total: number;
  count: number;
}

// Se agrupa por día local, igual que las fechas que se muestran en Pedidos.
const dateKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

export const percentage = (value: number, total: number): number =>
  total > 0 ? (value / total) * 100 : 0;

export function getSalesSummary(orders: Order[], period: SalesPeriod, reference: Date) {
  const today = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate());
  const days: DailySale[] = Array.from({ length: period }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - period + 1 + index);
    return { key: dateKey(date), date, total: 0, count: 0 };
  });
  const daysByKey = new Map(days.map((day) => [day.key, day]));
  const statusCounts: Record<OrderStatus, number> = {
    pendiente: 0,
    confirmado: 0,
    entregado: 0,
    cancelado: 0,
  };
  let orderCount = 0;
  let salesCount = 0;
  let totalCents = 0;

  for (const order of orders) {
    if (!order.active) continue;
    const createdAt = new Date(order.createdAt);
    if (!Number.isFinite(createdAt.getTime()) || createdAt > reference) continue;
    const day = daysByKey.get(dateKey(createdAt));
    if (!day) continue;

    orderCount += 1;
    statusCounts[order.status] += 1;

    // Pendientes y cancelados se muestran en el reparto, pero no suman ventas.
    if (order.status !== 'confirmado' && order.status !== 'entregado') continue;
    const cents = Math.round(order.total * 100);
    day.total += cents;
    day.count += 1;
    totalCents += cents;
    salesCount += 1;
  }

  // Los cálculos monetarios se acumulan en centavos para evitar errores decimales.
  return {
    days: days.map((day) => ({ ...day, total: day.total / 100 })),
    total: totalCents / 100,
    salesCount,
    orderCount,
    statusCounts,
    average: salesCount > 0 ? Math.round(totalCents / salesCount) / 100 : 0,
    deliveredPercent: percentage(statusCounts.entregado, orderCount),
  };
}

export function getInventorySummary(products: Product[], stock: Record<number, number>) {
  const byCategory: Record<Product['category'], { count: number; units: number }> = {
    mandil: { count: 0, units: 0 },
    guardapolvo: { count: 0, units: 0 },
    gorra: { count: 0, units: 0 },
  };
  let totalUnits = 0;
  let outOfStock = 0;
  let lowStock = 0;
  let inventoryCents = 0;

  for (const product of products) {
    const units = Math.max(0, stock[product.id] ?? 0);
    totalUnits += units;
    inventoryCents += Math.round(product.price * 100) * units;
    if (units === 0) outOfStock += 1;
    else if (units <= 5) lowStock += 1;
    byCategory[product.category].count += 1;
    byCategory[product.category].units += units;
  }

  return {
    totalProducts: products.length,
    totalUnits,
    outOfStock,
    lowStock,
    healthyStock: products.length - outOfStock - lowStock,
    inventoryValue: inventoryCents / 100,
    byCategory,
  };
}
