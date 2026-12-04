import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { AuthModal } from './components/AuthModal';
import { Terminos } from './components/Terminos';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import type { CartItem } from './components/CartDrawer';
import { clearSession } from './services/auth';
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from './services/productStore';
import { updateStock } from './services/stock';
import { createOrder } from './services/orders';
import { getApiErrorMessage } from './services/api';
import type { Product, ProductInput } from './types/product';
import type { SessionUser } from './types/user';
import imagenBanner from './assets/imagen1.jpg';
import './App.css';

function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'mandil' | 'guardapolvo' | 'gorra'>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState('');


  const [cartOpen, setCartOpen] = useState(false);
  const [confirmingOrder, setConfirmingOrder] = useState(false);

  // Vista activa: tienda, términos o panel interno.
  const [currentView, setCurrentView] = useState<'home' | 'terminos' | 'panel'>('home');

  const loadCatalog = useCallback(async () => {
    try {
      const data = await fetchProducts();
      setProducts(data);
      setLoadError('');
    } catch (error) {
      setLoadError(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const data = await fetchProducts();
        if (cancelled) return;
        setProducts(data);
        setLoadError('');
      } catch (error) {
        if (cancelled) return;
        setLoadError(getApiErrorMessage(error));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  // El aviso desaparece solo para no ensuciar la interfaz.
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const stockByProduct = useMemo(
    () => Object.fromEntries(products.map((product) => [product.id, product.stock])) as Record<number, number>,
    [products],
  );

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const addToCart = (product: Product) => {
    if (!currentUser) {
      return;
    }

    if (product.stock <= 0) {
      setNotice(`"${product.name}" no tiene stock disponible.`);
      return;
    }

    const existing = cart.find((item) => item.product.id === product.id);
    if (existing && existing.quantity >= product.stock) {
      setNotice(`No hay más stock disponible de "${product.name}".`);
      return;
    }

    setCart((prev) => {
      const current = prev.find((item) => item.product.id === product.id);
      if (current) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setNotice(`Añadiste "${product.name}" al carrito.`);
  };

  const increaseCartItem = (productId: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId) return item;
        if (item.quantity >= item.product.stock) return item;
        return { ...item, quantity: item.quantity + 1 };
      }),
    );
  };

  const decreaseCartItem = (productId: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, item.quantity - 1) }
          : item,
      ),
    );
  };

  const removeCartItem = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleLogin = (user: SessionUser) => {
    setCurrentUser(user);
    setNotice(`Bienvenido/a, ${user.username}.`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    clearSession();
    setCart([]);
    setCurrentView('home');
  };

  const handleConfirmOrder = async () => {
    if (!currentUser) {
      return;
    }

    if (cart.length === 0) {
      setCartOpen(false);
      return;
    }

    setConfirmingOrder(true);
    try {
      const order = await createOrder({
        userId: currentUser.id,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });
      setCart([]);
      setCartOpen(false);
      setNotice(`Pedido #${order.id} confirmado por $${order.total.toFixed(2)}.`);
      await loadCatalog();
    } catch (error) {
      setNotice(getApiErrorMessage(error));
    } finally {
      setConfirmingOrder(false);
    }
  };

  const handleChangeStock = async (productId: number, value: number) => {
    const nextValue = Number.isFinite(value)
      ? Math.max(0, Math.min(999, Math.floor(value)))
      : 0;

    try {
      const entry = await updateStock(productId, nextValue);
      setProducts((prev) =>
        prev.map((product) =>
          product.id === productId ? { ...product, stock: entry.quantity } : product,
        ),
      );
      setCart((prev) =>
        prev
          .map((item) =>
            item.product.id === productId
              ? { ...item, product: { ...item.product, stock: entry.quantity } }
              : item,
          )
          .filter((item) => item.quantity <= item.product.stock),
      );
    } catch (error) {
      console.error(error);
      await loadCatalog();
    }
  };

  const handleCreateProduct = async (input: ProductInput) => {
    await createProduct(input);
    await loadCatalog();
  };

  const handleUpdateProduct = async (id: number, input: ProductInput) => {
    await updateProduct(id, input);
    await loadCatalog();
  };

  const handleDeleteProduct = async (id: number) => {
    await deleteProduct(id);
    setCart((prev) => prev.filter((item) => item.product.id !== id));
    await loadCatalog();
  };

  // Filtrado combinado por categoría y búsqueda.
  const filteredProducts = products.filter((product) => {
    const matchesCategory = filter === 'all' || product.category === filter;
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.material.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // No se muestra ninguna sección del sistema hasta iniciar sesión.
  if (!currentUser) {
    return (
      <div className="login-gate">
        <AuthModal required onLogin={handleLogin} />
      </div>
    );
  }

  // Panel interno (solo admin y empleado).
  if (currentView === 'panel' && currentUser && currentUser.role !== 'cliente') {
    return (
      <AdminPanel
        products={products}
        stock={stockByProduct}
        currentUserId={currentUser.id}
        role={currentUser.role}
        onChangeStock={handleChangeStock}
        onCreateProduct={handleCreateProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onVolver={() => setCurrentView('home')}
      />
    );
  }

  // Ruta de términos y condiciones.
  if (currentView === 'terminos') {
    return <Terminos onVolver={() => setCurrentView('home')} />;
  }

  return (
    <div className="app-container">
      <Navbar
        cartCount={cartCount}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenPanel={() => setCurrentView('panel')}
        onOpenCart={() => setCartOpen(true)}
      />

      {notice && (
        <div className="mx-auto max-w-6xl px-4 pt-4">
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800">
            {notice}
          </p>
        </div>
      )}

      {loadError && (
        <div className="mx-auto max-w-6xl px-4 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <span>{loadError}</span>
            <button
              type="button"
              className="rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-700 hover:bg-red-100"
              onClick={() => {
                setLoading(true);
                void loadCatalog();
              }}
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      {/* Presentación del catálogo con fotografía local y búsqueda integrada. */}
      <section className="hero-banner" aria-labelledby="catalog-hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="hero-eyebrow">MANDILES CÁRNICOS ELDA</span>
            <h1 id="catalog-hero-title" className="hero-title">
              Protección para <span>cada jornada.</span>
            </h1>
            <p className="hero-subtitle">
              Indumentaria pensada para quienes dan lo mejor cada día.
              Mandiles, guardapolvos y accesorios para la industria cárnica.
            </p>
            <label className="hero-search-label" htmlFor="catalog-search">Encuentra tu equipamiento</label>
            <div className="search-container">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" strokeLinecap="round" />
              </svg>
              <input
                id="catalog-search"
                type="search"
                placeholder="Buscar por nombre o material"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="hero-categories" aria-label="Nuestras líneas">
              <span>Mandiles</span><span>Guardapolvos</span><span>Gorras</span>
            </div>
          </div>
          <figure className="hero-visual">
            <div className="hero-photo-frame">
              <img src={imagenBanner} alt="Profesional con mandil de trabajo" width="1334" height="2000" />
            </div>
            <span className="hero-photo-tag">INDUMENTARIA<br />PROFESIONAL</span>
            <figcaption className="hero-photo-caption">
              <span aria-hidden="true" className="hero-caption-mark">CE</span>
              <div><span>HECHO PARA TRABAJAR</span><strong>Comodidad en cada detalle.</strong></div>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Catálogo y Filtros */}
      <main className="main-content" id="catalogo">
        <div className="filter-container">
          <button
            onClick={() => setFilter('all')}
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          >
            Todos
          </button>
          <button
            onClick={() => setFilter('mandil')}
            className={`filter-btn ${filter === 'mandil' ? 'active' : ''}`}
          >
            Mandiles
          </button>
          <button
            onClick={() => setFilter('guardapolvo')}
            className={`filter-btn ${filter === 'guardapolvo' ? 'active' : ''}`}
          >
            Guardapolvos
          </button>
          <button
            onClick={() => setFilter('gorra')}
            className={`filter-btn ${filter === 'gorra' ? 'active' : ''}`}
          >
            Gorras
          </button>
        </div>

        {loading && products.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6b7280' }}>
            <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Cargando catálogo…</p>
          </div>
        )}

        {/* Mensaje si no se encuentran productos */}
        {!loading && filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6b7280' }}>
            <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>No se encontraron productos.</p>
            <p>Intenta con otra palabra clave o cambia la categoría.</p>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={addToCart}
                stock={stockByProduct[product.id] ?? 0}
                style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
              />
            ))}
          </div>
        )}
      </main>

      {/* Sección Nosotros */}
      <section id="nosotros" className="section-nosotros">
        <div className="section-container">
          <h2 className="section-title">Sobre CárnicosPro</h2>
          <p>
            Somos fabricantes de indumentaria y equipamiento de protección para la industria cárnica.
            Nuestros guardapolvos y mandiles están diseñados para resistir las exigencias del trabajo diario.
          </p>
        </div>
      </section>

      {/* Sección Contacto */}
      <section id="contacto" className="section-contacto">
        <div className="section-container">
          <h2 className="section-title">¿Compras al por mayor?</h2>
          <a
            href="https://wa.me/1234567890"
            target="_blank"
            rel="noreferrer"
            className="whatsapp-btn"
          >
            💬Hablar por WhatsApp
          </a>
        </div>
      </section>

      {/* Footer con enlace a la ruta de términos */}
      <footer className="footer-container">
        <p>© CárnicosPro - Indumentaria y Equipamiento para Carnicerías.</p>
        <button
          onClick={() => setCurrentView('terminos')}
          style={{
            background: 'none',
            border: 'none',
            color: '#3b82f6',
            textDecoration: 'underline',
            cursor: 'pointer',
            marginTop: '0.5rem',
          }}
        >
          Ver Términos y Condiciones
        </button>
      </footer>

      <CartDrawer
        open={cartOpen}
        items={cart}
        confirming={confirmingOrder}
        onClose={() => setCartOpen(false)}
        onIncrease={increaseCartItem}
        onDecrease={decreaseCartItem}
        onRemove={removeCartItem}
        onConfirm={() => void handleConfirmOrder()}
      />
    </div>
  );
}

export default App;
