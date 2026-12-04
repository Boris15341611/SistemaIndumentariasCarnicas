import React, { useState } from 'react';
import type { Product } from '../types/product';
import { PLACEHOLDER_IMAGE } from '../services/productStore';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  stock: number;
  style?: React.CSSProperties;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  stock,
  style,
}) => {
  const [openSection, setOpenSection] = useState<'details' | 'stock' | null>(null);
  const sinStock = stock <= 0;
  const panelId = `product-info-${product.id}`;

  const toggleSection = (section: 'details' | 'stock') => {
    setOpenSection((current) => (current === section ? null : section));
  };

  return (
    <article className="card-container" style={style}>
      <div className="card-image-wrap">
        <img
          src={product.image || PLACEHOLDER_IMAGE}
          alt={product.name}
          className="card-image"
        />
        <span className="card-category">{product.category}</span>
      </div>

      <div className="card-body">
        <h3 className="card-title">{product.name}</h3>

        <div className="card-toggle-row">
          <button
            type="button"
            className={`card-toggle ${openSection === 'details' ? 'is-active' : ''}`}
            aria-expanded={openSection === 'details'}
            aria-controls={panelId}
            onClick={() => toggleSection('details')}
          >
            <span>Detalles</span>
            <span className="card-toggle-icon" aria-hidden="true">
              {openSection === 'details' ? '−' : '+'}
            </span>
          </button>
          <button
            type="button"
            className={`card-toggle ${openSection === 'stock' ? 'is-active' : ''}`}
            aria-expanded={openSection === 'stock'}
            aria-controls={panelId}
            onClick={() => toggleSection('stock')}
          >
            <span>Stock</span>
            <span className="card-toggle-icon" aria-hidden="true">
              {openSection === 'stock' ? '−' : '+'}
            </span>
          </button>
        </div>

        {openSection && (
          <div id={panelId} className="card-expand-panel anim-fade-in">
            {openSection === 'details' ? (
              <>
                <p className="card-description">{product.description}</p>
                <div className="card-detail-line">
                  <span>Material</span>
                  <strong>{product.material || 'No especificado'}</strong>
                </div>
                <div className="card-detail-line card-price-line">
                  <span>Precio</span>
                  <strong>${product.price.toFixed(2)}</strong>
                </div>
                <button
                  type="button"
                  className="card-button"
                  onClick={() => onAddToCart(product)}
                  disabled={sinStock}
                  title={sinStock ? 'Producto sin stock' : 'Añadir al carrito'}
                >
                  {sinStock ? 'Sin stock' : 'Añadir al carrito'}
                </button>
              </>
            ) : (
              <div className={`card-stock-message ${sinStock ? 'is-empty' : ''}`}>
                <span className="card-stock-dot" aria-hidden="true" />
                {sinStock ? 'Sin unidades disponibles' : `${stock} unidades disponibles`}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
