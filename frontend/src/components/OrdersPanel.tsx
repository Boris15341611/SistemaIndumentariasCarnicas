import React, { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../services/api';
import { deleteOrder, fetchOrders, updateOrderStatus } from '../services/orders';
import type { Order, OrderStatus } from '../types/order';
import type { Role } from '../types/user';

interface OrdersPanelProps {
  role: Role;
}

const STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'entregado', label: 'Entregado' },
  { value: 'cancelado', label: 'Cancelado' },
];

const STATUS_CLASSES: Record<OrderStatus, string> = {
  pendiente: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmado: 'bg-blue-50 text-blue-700 border-blue-200',
  entregado: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelado: 'bg-red-50 text-red-700 border-red-200',
};

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('es-AR');
};

export const OrdersPanel: React.FC<OrdersPanelProps> = ({ role }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      const data = await fetchOrders();
      setOrders(data);
      setError('');
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const data = await fetchOrders();
        if (cancelled) return;
        setOrders(data);
        setError('');
      } catch (error) {
        if (cancelled) return;
        setError(getApiErrorMessage(error));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleStatusChange = async (order: Order, status: OrderStatus) => {
    if (status === order.status) return;

    setBusyId(order.id);
    setError('');
    setNotice('');

    try {
      await updateOrderStatus(order.id, status);
      setNotice(`Pedido #${order.id} actualizado a "${status}".`);
      await loadOrders();
    } catch (updateError) {
      setError(getApiErrorMessage(updateError));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (order: Order) => {
    if (!window.confirm(`¿Eliminar el pedido #${order.id} de "${order.customerName}"?`)) {
      return;
    }

    setBusyId(order.id);
    setError('');
    setNotice('');

    try {
      await deleteOrder(order.id);
      setNotice(`Pedido #${order.id} eliminado.`);
      await loadOrders();
    } catch (deleteError) {
      setError(getApiErrorMessage(deleteError));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <p className="auth-hint">Cargando pedidos…</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-600">
          Pedidos confirmados desde la tienda. Puedes cambiar el estado o eliminar (baja lógica).
        </p>
        <button type="button" className="admin-btn secondary" onClick={() => void loadOrders()}>
          Actualizar
        </button>
      </div>

      {error && <p className="auth-error" role="alert">{error}</p>}
      {notice && <p className="auth-success">{notice}</p>}

      {orders.length === 0 && (
        <p className="auth-hint">Todavía no hay pedidos registrados.</p>
      )}

      {orders.map((order) => (
        <article
          key={order.id}
          className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
        >
          <header className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-gray-900">Pedido #{order.id}</h3>
              <p className="text-sm text-gray-600">
                {order.customerName} · {order.customerEmail}
              </p>
              <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_CLASSES[order.status]}`}>
                {STATUS_OPTIONS.find((option) => option.value === order.status)?.label ?? order.status}
              </span>

              <select
                className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm"
                value={order.status}
                onChange={(event) =>
                  void handleStatusChange(order, event.target.value as OrderStatus)
                }
                disabled={busyId === order.id}
                aria-label={`Cambiar estado del pedido ${order.id}`}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              {role === 'admin' && (
                <button
                  type="button"
                  className="admin-btn danger"
                  onClick={() => void handleDelete(order)}
                  disabled={busyId === order.id}
                >
                  Eliminar
                </button>
              )}
            </div>
          </header>

          <ul className="mt-3 divide-y divide-gray-100 border-t border-gray-100 pt-2">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-1.5 text-sm">
                <span className="text-gray-700">
                  {item.quantity} × {item.productName}
                </span>
                <span className="font-semibold text-gray-800">${item.subtotal.toFixed(2)}</span>
              </li>
            ))}
          </ul>

          <footer className="mt-2 flex items-center justify-between border-t border-gray-100 pt-2">
            <span className="text-sm font-semibold text-gray-600">Total</span>
            <span className="text-lg font-extrabold text-gray-900">${order.total.toFixed(2)}</span>
          </footer>
        </article>
      ))}
    </div>
  );
};
