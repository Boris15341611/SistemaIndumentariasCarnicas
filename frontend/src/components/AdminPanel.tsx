import React, { useState } from 'react';
import { AdminOverview } from './AdminOverview';
import { AdminProducts } from './AdminProducts';
import { AdminUsers } from './AdminUsers';
import { OrdersPanel } from './OrdersPanel';
import type { Product, ProductInput } from '../types/product';
import type { Role } from '../types/user';

interface AdminPanelProps {
  products: Product[];
  stock: Record<number, number>;
  currentUserId: number;
  role: Extract<Role, 'admin' | 'empleado'>;
  onChangeStock: (productId: number, value: number) => Promise<void>;
  onCreateProduct: (input: ProductInput) => Promise<void>;
  onUpdateProduct: (id: number, input: ProductInput) => Promise<void>;
  onDeleteProduct: (id: number) => Promise<void>;
  onVolver: () => void;
}

type Tab = 'resumen' | 'productos' | 'stock' | 'pedidos' | 'empleados';

const getStockStatus = (value: number) => {
  if (value <= 0) return { label: 'Sin stock', tone: 'danger' as const };
  if (value <= 5) return { label: 'Bajo', tone: 'warn' as const };
  return { label: 'OK', tone: 'ok' as const };
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  stock,
  currentUserId,
  role,
  onChangeStock,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onVolver,
}) => {
  const [tab, setTab] = useState<Tab>(role === 'admin' ? 'resumen' : 'pedidos');

  const tabs: Array<[Tab, string]> =
    role === 'admin'
      ? [
          ['resumen', 'Resumen'],
          ['productos', 'Productos'],
          ['stock', 'Stock'],
          ['pedidos', 'Pedidos'],
          ['empleados', 'Empleados'],
        ]
      : [['pedidos', 'Pedidos']];

  const maxProductUnits = Math.max(1, ...products.map((p) => Math.max(0, stock[p.id] ?? 0)));

  return (
    <div className="admin-container">
      <div className="admin-card">
        <header className="admin-header">
          <div className="admin-header-copy">
            <span className="admin-header-eyebrow">MANDILES CÁRNICOS ELDA · GESTIÓN</span>
            <h1>{role === 'admin' ? 'Panel de control' : 'Panel de pedidos'}</h1>
            <p>{role === 'admin'
              ? 'Cada venta cuenta. Tu negocio, en perspectiva.'
              : 'Organiza los pedidos y acompaña cada entrega.'}</p>
          </div>
          <div className="admin-header-actions">
            <span className="admin-header-role">{role === 'admin' ? 'Administrador' : 'Empleado'}</span>
            <button type="button" className="admin-back-button" onClick={onVolver}>
              <span aria-hidden="true">←</span> Volver a la tienda
            </button>
          </div>
        </header>

        <div className="admin-tabs">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`admin-tab ${tab === id ? 'active' : ''}`}
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'resumen' && (
          <AdminOverview products={products} stock={stock} />
        )}

        {tab === 'productos' && (
          <div className="anim-fade-in">
            <p className="auth-subtitle">
              Crea, edita o elimina productos. Los cambios se guardan en la base de datos.
            </p>
            <AdminProducts
              products={products}
              onCreate={onCreateProduct}
              onUpdate={onUpdateProduct}
              onDelete={onDeleteProduct}
            />
          </div>
        )}

        {tab === 'stock' && (
          <div className="anim-fade-in">
            <p className="auth-subtitle">
              Ajusta el stock disponible de cada producto. Los cambios se guardan en la base de datos.
            </p>

            <div className="admin-list">
              {products.map((product) => {
                const units = Math.max(0, stock[product.id] ?? 0);
                const status = getStockStatus(units);
                const width = (units / maxProductUnits) * 100;
                return (
                  <div className="admin-row" key={product.id}>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong>{product.name}</strong>
                        <span className="admin-category !ml-0">{product.category}</span>
                        <span className={`admin-status admin-status-${status.tone}`}>{status.label}</span>
                      </div>
                      <div className="mt-2 h-2 max-w-xs overflow-hidden rounded-full bg-gray-200">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            status.tone === 'danger'
                              ? 'bg-red-500'
                              : status.tone === 'warn'
                                ? 'bg-amber-500'
                                : 'bg-emerald-600'
                          }`}
                          style={{ width: `${width}%` }}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <StockInput
                      value={units}
                      onCommit={(value) => onChangeStock(product.id, value)}
                    />
                  </div>
                );
              })}
              {products.length === 0 && (
                <p className="auth-hint">No hay productos para gestionar stock.</p>
              )}
            </div>
          </div>
        )}

        {tab === 'pedidos' && (
          <div className="anim-fade-in">
            <p className="auth-subtitle">
              Gestiona los pedidos confirmados desde la tienda y su estado de entrega.
            </p>
            <OrdersPanel role={role} />
          </div>
        )}

        {tab === 'empleados' && (
          <div className="anim-fade-in">
            <p className="auth-subtitle">
              Gestiona las cuentas internas. Solo el administrador puede crear o eliminar empleados.
            </p>
            <AdminUsers currentUserId={currentUserId} />
          </div>
        )}
      </div>
    </div>
  );
};

interface StockInputProps {
  value: number;
  onCommit: (value: number) => Promise<void>;
}

// El stock se guarda al salir del campo o presionar Enter, no en cada tecla.
const StockInput: React.FC<StockInputProps> = ({ value, onCommit }) => {
  // null = mostrar el valor real; un texto = edición en curso.
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const commit = async () => {
    if (draft === null) return;
    const next = Number(draft);

    if (!Number.isFinite(next) || next < 0) {
      setDraft(null);
      return;
    }
    if (Math.floor(next) === value) {
      setDraft(null);
      return;
    }

    setSaving(true);
    try {
      await onCommit(Math.floor(next));
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <label className="admin-stock">
      Stock
      <input
        type="number"
        min={0}
        max={999}
        value={draft ?? String(value)}
        disabled={saving}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => void commit()}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur();
          }
        }}
      />
    </label>
  );
};
