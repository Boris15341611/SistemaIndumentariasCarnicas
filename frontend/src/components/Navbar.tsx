import { useState } from 'react';
import logo from '../assets/imagen1.jpg';
import type { Role, SessionUser } from '../types/user';

interface NavbarProps {
  cartCount: number;
  currentUser: SessionUser | null;
  onLogout: () => void;
  onOpenPanel: () => void;
  onOpenCart: () => void;
}

const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  empleado: 'Empleado',
  cliente: 'Cliente',
};

export const Navbar = ({
  cartCount,
  currentUser,
  onLogout,
  onOpenPanel,
  onOpenCart,
}: NavbarProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const canOpenPanel =
    currentUser !== null && (currentUser.role === 'admin' || currentUser.role === 'empleado');

  const handlePanel = () => {
    closeMenu();
    onOpenPanel();
  };

  const handleLogout = () => {
    closeMenu();
    onLogout();
  };

  const handleCart = () => {
    closeMenu();
    onOpenCart();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-stone-800/60 bg-stone-950/95 text-white shadow-lg backdrop-blur">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <a href="#catalogo" className="flex min-w-0 items-center gap-3" onClick={closeMenu}>
            <img
              src={logo}
              alt="Mandiles Cárnicos Elda"
              className="h-10 w-10 rounded-xl object-cover ring-2 ring-white/20 shadow-sm"
            />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-lg font-extrabold tracking-wide text-white">
                MandilesCárnicosElda
              </p>
              <p className="hidden text-[11px] font-medium uppercase tracking-[0.18em] text-stone-300/80 sm:block">
                Indumentaria profesional
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-1 md:flex">
              <a
                href="#catalogo"
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-100 transition hover:bg-white/10 hover:text-white"
            >
              Catálogo
            </a>
            <a
              href="#nosotros"
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-100 transition hover:bg-white/10 hover:text-white"
            >
              Nosotros
            </a>

            <div className="mx-2 h-6 w-px bg-white/20" aria-hidden="true" />

            {currentUser && (
              <>
                <div className="flex items-center gap-2 rounded-full bg-stone-800/80 px-3 py-1.5 text-sm">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
                    {currentUser.username.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-28 truncate font-medium">{currentUser.username}</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-stone-100">
                    {ROLE_LABELS[currentUser.role]}
                  </span>
                </div>

                {canOpenPanel && (
                  <button
                    type="button"
                    onClick={onOpenPanel}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-stone-100 transition hover:bg-white/10 hover:text-white"
                  >
                    Panel
                  </button>
                )}

                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-stone-100 transition hover:bg-white/10 hover:text-white"
                >
                  Salir
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              className="ml-1 inline-flex items-center gap-2 rounded-xl bg-stone-50 px-4 py-2 text-sm font-bold text-red-900 shadow-sm transition hover:bg-stone-200"
              aria-label={`Carrito, ${cartCount} productos`}
            >
              <span>Carrito</span>
              <span
                key={cartCount}
                className="inline-flex min-w-6 items-center justify-center rounded-full bg-red-800 px-1.5 py-0.5 text-xs font-bold text-white anim-cart-bump"
              >
                {cartCount}
              </span>
            </button>
          </nav>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/5 transition hover:bg-white/10 md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-nav"
            className="border-t border-white/10 py-3 md:hidden anim-fade-slide-down"
          >
            <div className="flex flex-col gap-1">
              <a
                href="#catalogo"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-100 transition hover:bg-white/10"
              >
                Catálogo
              </a>
              <a
                href="#nosotros"
                onClick={closeMenu}
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-100 transition hover:bg-white/10"
              >
                Nosotros
              </a>

              {currentUser && (
                <div className="my-2 flex items-center gap-3 rounded-xl bg-stone-800/80 px-3 py-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-sm font-bold">
                    {currentUser.username.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{currentUser.username}</p>
                    <p className="text-xs text-stone-300">{ROLE_LABELS[currentUser.role]}</p>
                  </div>
                </div>
              )}

              {canOpenPanel && (
                <button
                  type="button"
                  onClick={handlePanel}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-stone-100 transition hover:bg-white/10"
                >
                  Panel de gestión
                </button>
              )}

              {currentUser && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-stone-100 transition hover:bg-white/10"
                >
                  Salir
                </button>
              )}

              <div className="mt-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={handleCart}
                  className="inline-flex w-full items-center justify-between rounded-xl bg-stone-50 px-4 py-2.5 text-sm font-bold text-red-900"
                  aria-label={`Carrito, ${cartCount} productos`}
                >
                  <span>Carrito</span>
                  <span
                    key={cartCount}
                    className="inline-flex min-w-6 items-center justify-center rounded-full bg-red-800 px-1.5 py-0.5 text-xs font-bold text-white anim-cart-bump"
                  >
                    {cartCount}
                  </span>
                </button>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};
