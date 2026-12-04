import React from 'react';
import type { Product } from '../types/product';
import { PLACEHOLDER_IMAGE } from '../services/productStore';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  confirming: boolean;
  onClose: () => void;
  onIncrease: (productId: number) => void;
  onDecrease: (productId: number) => void;
  onRemove: (productId: number) => void;
  onConfirm: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  confirming,
  onClose,
  onIncrease,
  onDecrease,
  onRemove,
  onConfirm,
}) => {
  if (!open) return null;

  const totalUnits = items.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl anim-fade-slide-down"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">Tu carrito</h2>
            <p className="text-sm text-gray-500">
              {totalUnits === 0 ? 'Sin productos' : `${totalUnits} unidad(es)`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100"
            aria-label="Cerrar carrito"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {items.length === 0 && (
            <p className="mt-10 text-center text-sm text-gray-500">
              Todavía no agregaste productos. Explora el catálogo y pulsa “Añadir”.
            </p>
          )}

          {items.map((item) => (
            <div
              key={item.product.id}
              className="flex gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3"
            >
              <img
                src={item.product.image || PLACEHOLDER_IMAGE}
                alt={item.product.name}
                className="h-16 w-16 shrink-0 rounded-lg object-cover"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-gray-800">{item.product.name}</p>
                <p className="text-sm text-gray-500">${item.product.price.toFixed(2)} c/u</p>

                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    className="h-7 w-7 rounded-md border border-gray-300 bg-white text-sm font-bold text-gray-700 transition hover:bg-gray-100 disabled:opacity-40"
                    onClick={() => onDecrease(item.product.id)}
                    disabled={item.quantity <= 1}
                    aria-label={`Quitar una unidad de ${item.product.name}`}
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    className="h-7 w-7 rounded-md border border-gray-300 bg-white text-sm font-bold text-gray-700 transition hover:bg-gray-100 disabled:opacity-40"
                    onClick={() => onIncrease(item.product.id)}
                    disabled={item.quantity >= item.product.stock}
                    aria-label={`Agregar una unidad de ${item.product.name}`}
                  >
                    +
                  </button>

                  <button
                    type="button"
                    className="ml-auto text-xs font-semibold text-red-700 underline"
                    onClick={() => onRemove(item.product.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>

              <span className="self-center text-sm font-bold text-gray-800">
                ${(item.product.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-200 px-5 py-4">
          <div className="mb-3 flex items-center justify-between text-base">
            <span className="font-semibold text-gray-600">Total</span>
            <span className="text-xl font-extrabold text-gray-900">${totalPrice.toFixed(2)}</span>
          </div>

          <button
            type="button"
            onClick={onConfirm}
            disabled={items.length === 0 || confirming}
            className="w-full rounded-xl bg-red-800 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {confirming ? 'Confirmando pedido…' : 'Confirmar pedido'}
          </button>
          <p className="mt-2 text-center text-xs text-gray-500">
            El stock se descuenta al confirmar el pedido.
          </p>
        </div>
      </div>
    </div>
  );
};
