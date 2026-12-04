import React, { useState } from 'react';
import { getApiErrorMessage } from '../services/api';
import { PLACEHOLDER_IMAGE } from '../services/productStore';
import type { Product, ProductInput } from '../types/product';

interface AdminProductsProps {
  products: Product[];
  onCreate: (input: ProductInput) => Promise<void>;
  onUpdate: (id: number, input: ProductInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

interface FormState {
  name: string;
  category: Product['category'];
  price: string;
  image: string;
  description: string;
  material: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  category: 'mandil',
  price: '',
  image: '',
  description: '',
  material: '',
};

export const AdminProducts: React.FC<AdminProductsProps> = ({
  products,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      image: product.image,
      description: product.description,
      material: product.material,
    });
    setError('');
    setNotice('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const name = form.name.trim();
    const price = Number(form.price);

    if (!name) {
      setError('El nombre del producto es obligatorio.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError('El precio debe ser un número mayor que 0.');
      return;
    }

    const input: ProductInput = {
      name,
      category: form.category,
      price: Math.round(price * 100) / 100,
      image: form.image.trim() || PLACEHOLDER_IMAGE,
      description: form.description.trim(),
      material: form.material.trim(),
    };

    try {
      if (editingId === null) {
        await onCreate(input);
        setNotice('Producto creado correctamente.');
      } else {
        await onUpdate(editingId, input);
        setNotice('Producto actualizado correctamente.');
      }
    } catch (submitError) {
      setError(getApiErrorMessage(submitError));
      return;
    }

    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`¿Eliminar "${product.name}" del catálogo?`)) return;

    setError('');
    setNotice('');

    try {
      await onDelete(product.id);
      if (editingId === product.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      setNotice('Producto eliminado.');
    } catch (deleteError) {
      setError(getApiErrorMessage(deleteError));
    }
  };

  return (
    <div>
      <form className="admin-form" onSubmit={handleSubmit}>
        <h2>{editingId === null ? 'Nuevo producto' : `Editar producto #${editingId}`}</h2>

        <div className="admin-form-grid">
          <label>
            Nombre
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Mandil impermeable"
              required
            />
          </label>

          <label>
            Categoría
            <select
              value={form.category}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  category: event.target.value as Product['category'],
                }))
              }
            >
              <option value="mandil">Mandil</option>
              <option value="guardapolvo">Guardapolvo</option>
              <option value="gorra">Gorra</option>
            </select>
          </label>

          <label>
            Precio
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
              placeholder="45.00"
              required
            />
          </label>

          <label>
            Imagen (URL)
            <input
              type="text"
              value={form.image}
              onChange={(event) => setForm((prev) => ({ ...prev, image: event.target.value }))}
              placeholder="https://... (opcional)"
            />
          </label>
        </div>

        <label>
          Material
          <input
            type="text"
            value={form.material}
            onChange={(event) => setForm((prev) => ({ ...prev, material: event.target.value }))}
            placeholder="PVC pesado"
          />
        </label>

        <label>
          Descripción
          <textarea
            rows={3}
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="Descripción del producto"
          />
        </label>

        {form.image.trim() && (
          <img src={form.image} alt="Vista previa" className="admin-preview" />
        )}

        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p className="auth-success">{notice}</p>}

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn primary">
            {editingId === null ? 'Crear producto' : 'Guardar cambios'}
          </button>
          {editingId !== null && (
            <button type="button" className="admin-btn secondary" onClick={resetForm}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="admin-products">
        <h2>Catálogo ({products.length})</h2>

        {products.length === 0 && (
          <p className="auth-hint">No hay productos. Crea el primero con el formulario de arriba.</p>
        )}

        {products.map((product) => (
          <div className="admin-product" key={product.id}>
            <img
              src={product.image || PLACEHOLDER_IMAGE}
              alt={product.name}
              className="admin-thumb"
            />

            <div className="admin-product-info">
              <strong>{product.name}</strong>
              <span className="admin-category">{product.category}</span>
              <span className="admin-price">${product.price.toFixed(2)}</span>
            </div>

            <div className="admin-actions">
              <button type="button" className="admin-btn" onClick={() => startEdit(product)}>
                Editar
              </button>
              <button
                type="button"
                className="admin-btn danger"
                onClick={() => handleDelete(product)}
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
