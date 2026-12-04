import { useEffect, useId, useMemo, useState } from 'react';
import { getApiErrorMessage } from '../services/api';
import { getInventorySummary, getSalesSummary, percentage } from '../services/dashboard';
import type { DailySale, SalesPeriod } from '../services/dashboard';
import { fetchOrders } from '../services/orders';
import type { Order } from '../types/order';
import type { Product } from '../types/product';
import './AdminOverview.css';

interface AdminOverviewProps {
  products: Product[];
  stock: Record<number, number>;
}

const money = (value: number) =>
  `$${value.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const percent = (value: number) =>
  `${value.toLocaleString('es-AR', { maximumFractionDigits: 1 })}%`;
const shortDate = (date: Date) =>
  date.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });

const ORDER_SEGMENTS = [
  { key: 'pendiente', label: 'Pendientes', color: '#b78338' },
  { key: 'confirmado', label: 'Confirmados', color: '#8e252b' },
  { key: 'entregado', label: 'Entregados', color: '#487763' },
  { key: 'cancelado', label: 'Cancelados', color: '#aaa097' },
] as const;

const CATEGORIES = [
  { key: 'mandil', label: 'Mandiles', color: '#8e252b' },
  { key: 'guardapolvo', label: 'Guardapolvos', color: '#b78338' },
  { key: 'gorra', label: 'Gorras', color: '#487763' },
] as const;

export function AdminOverview({ products, stock }: AdminOverviewProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState<SalesPeriod>(7);
  const [refreshKey, setRefreshKey] = useState(0);
  const [reference, setReference] = useState(() => new Date());

  // Se vuelve a consultar al entrar a Resumen y al pulsar Actualizar ventas.
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const data = await fetchOrders();
        if (cancelled) return;
        setOrders(data);
        setReference(new Date());
        setError('');
      } catch (loadError) {
        if (!cancelled) setError(getApiErrorMessage(loadError));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const sales = useMemo(() => getSalesSummary(orders, period, reference), [orders, period, reference]);
  const inventory = useMemo(() => getInventorySummary(products, stock), [products, stock]);
  const orderSegments = ORDER_SEGMENTS.map((segment) => ({
    ...segment, value: sales.statusCounts[segment.key],
  }));
  const stockSegments = [
    { label: 'Stock saludable', value: inventory.healthyStock, color: '#487763' },
    { label: 'Stock bajo', value: inventory.lowStock, color: '#b78338' },
    { label: 'Sin stock', value: inventory.outOfStock, color: '#8e252b' },
  ];

  return (
    <div className="dashboard-overview anim-fade-in">
      <div className="dashboard-toolbar">
        <div>
          <h2>Resumen del negocio</h2>
          <p>{shortDate(sales.days[0].date)} — {shortDate(reference)} · Incluye hoy</p>
        </div>
        <div className="dashboard-controls">
          <div className="dashboard-period" role="group" aria-label="Periodo de ventas">
            {([7, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                aria-pressed={period === days}
                onClick={() => setPeriod(days)}
              >
                {days} días
              </button>
            ))}
          </div>
          <button
            type="button"
            className="dashboard-refresh"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              setError('');
              setRefreshKey((key) => key + 1);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M20 7v5h-5M4 17v-5h5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M6.1 7a7 7 0 0 1 11.5-1L20 9M4 15l2.4 3A7 7 0 0 0 18 17" strokeLinecap="round" />
            </svg>
            {loading ? 'Cargando…' : 'Actualizar ventas'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="dashboard-loading" role="status">
          <div className="dashboard-skeleton-grid" aria-hidden="true">
            {[0, 1, 2, 3].map((key) => <div key={key} />)}
          </div>
          <p>Cargando los indicadores de ventas…</p>
        </div>
      ) : error ? (
        <div className="dashboard-fetch-error" role="alert">
          <strong>No pudimos cargar las ventas.</strong>
          <p>{error}</p>
          <p>Pulsa «Actualizar ventas» para reintentar.</p>
        </div>
      ) : (
        <>
          <div className="dashboard-metrics">
            <MetricCard symbol="$" title="Ventas del periodo" value={money(sales.total)}
              detail={`${sales.salesCount} pedidos confirmados o entregados`} featured />
            <MetricCard symbol="#" title="Pedidos recibidos" value={String(sales.orderCount)}
              detail="Todos los estados del periodo" />
            <MetricCard symbol="≈" title="Ticket promedio" value={money(sales.average)}
              detail="Importe medio por venta" />
            <MetricCard symbol="%" title="Pedidos entregados"
              value={sales.orderCount > 0 ? percent(sales.deliveredPercent) : '—'}
              detail={`${sales.statusCounts.entregado} de ${sales.orderCount} pedidos del periodo`} />
          </div>

          <div className="dashboard-sales-grid">
            <section className="dashboard-chart-card" aria-labelledby="daily-sales-title">
              <div className="dashboard-chart-heading">
                <div>
                  <span className="dashboard-eyebrow">RENDIMIENTO</span>
                  <h3 id="daily-sales-title">Ventas por día</h3>
                </div>
                <span className="dashboard-chart-badge">Últimos {period} días</span>
              </div>
              {sales.salesCount > 0 ? (
                <SalesChart key={period} days={sales.days} />
              ) : (
                <div className="dashboard-chart-empty">
                  <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
                    <path d="M8 10v36h40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <path d="m14 34 10-10 9 5 14-15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M38 14h9v9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <strong>Aún no hay ventas en este periodo</strong>
                  <p>Al confirmar o entregar pedidos, verás aquí su evolución diaria.</p>
                </div>
              )}
              <p className="dashboard-chart-note">
                Importes de pedidos confirmados y entregados, por fecha de creación (hora local).
                Los pendientes y cancelados no suman ventas.
              </p>
            </section>

            <section className="dashboard-chart-card" aria-labelledby="order-share-title">
              <div className="dashboard-chart-heading">
                <div>
                  <span className="dashboard-eyebrow">DISTRIBUCIÓN</span>
                  <h3 id="order-share-title">Estado de los pedidos</h3>
                </div>
              </div>
              <DonutChart segments={orderSegments} value={String(sales.orderCount)} label="pedidos" />
              <ChartLegend segments={orderSegments} total={sales.orderCount} />
              {sales.orderCount === 0 && (
                <p className="dashboard-chart-note">Sin pedidos en el periodo seleccionado.</p>
              )}
            </section>
          </div>
        </>
      )}

      <div className="dashboard-inventory-heading">
        <div>
          <span className="dashboard-eyebrow">INVENTARIO</span>
          <h2>Disponibilidad de productos</h2>
        </div>
        <span className="dashboard-chart-badge">Stock actual · Todos los productos</span>
      </div>
      <div className="dashboard-inventory-grid">
        <section className="dashboard-chart-card" aria-labelledby="category-share-title">
          <div className="dashboard-chart-heading">
            <div>
              <h3 id="category-share-title">Stock por categoría</h3>
              <p>Porcentaje sobre las unidades disponibles.</p>
            </div>
            <span className="dashboard-unit-total"><strong>{inventory.totalUnits}</strong> unidades</span>
          </div>
          <div className="dashboard-category-bars">
            {CATEGORIES.map((category) => {
              const data = inventory.byCategory[category.key];
              const share = percentage(data.units, inventory.totalUnits);
              return (
                <div key={category.key} className="dashboard-category-row">
                  <div>
                    <span>{category.label}</span>
                    <strong>{percent(share)}</strong>
                  </div>
                  <div className="dashboard-bar-track" aria-hidden="true">
                    <div style={{ width: `${share}%`, backgroundColor: category.color }} />
                  </div>
                  <p>{data.units} unidades · {data.count} productos</p>
                </div>
              );
            })}
          </div>
          <div className="dashboard-inventory-footer">
            <span>Valor del inventario <strong>{money(inventory.inventoryValue)}</strong></span>
            <span>Productos activos <strong>{inventory.totalProducts}</strong></span>
          </div>
          {inventory.totalUnits === 0 && <p className="dashboard-chart-note">No hay unidades disponibles.</p>}
        </section>

        <section className="dashboard-chart-card" aria-labelledby="stock-health-title">
          <div className="dashboard-chart-heading">
            <div>
              <h3 id="stock-health-title">Salud del inventario</h3>
              <p>Porcentaje de productos según su stock.</p>
            </div>
          </div>
          <div className="dashboard-stock-health">
            <DonutChart segments={stockSegments}
              value={inventory.totalProducts > 0 ? percent(percentage(inventory.healthyStock, inventory.totalProducts)) : '—'}
              label="stock saludable" />
            <ChartLegend segments={stockSegments} total={inventory.totalProducts} />
          </div>
          <p className="dashboard-chart-note">
            {inventory.totalProducts === 0
              ? 'No hay productos en el catálogo.'
              : `${inventory.lowStock + inventory.outOfStock} productos requieren atención. Stock bajo: 1 a 5 unidades; saludable: más de 5.`}
          </p>
        </section>
      </div>
    </div>
  );
}

interface MetricCardProps {
  symbol: string;
  title: string;
  value: string;
  detail: string;
  featured?: boolean;
}

function MetricCard({ symbol, title, value, detail, featured }: MetricCardProps) {
  return (
    <div className={`dashboard-metric${featured ? ' is-featured' : ''}`}>
      <div className="dashboard-metric-heading">
        <p>{title}</p><span aria-hidden="true">{symbol}</span>
      </div>
      <strong className="dashboard-metric-value">{value}</strong>
      <p className="dashboard-metric-detail">{detail}</p>
    </div>
  );
}

interface ChartSegment {
  label: string;
  value: number;
  color: string;
}

function DonutChart({ segments, value, label }: { segments: ChartSegment[]; value: string; label: string }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  return (
    <div className="dashboard-donut">
      <svg viewBox="0 0 200 200" role="img" aria-label={total > 0
        ? segments.map((segment) => `${segment.label}: ${percent(percentage(segment.value, total))}`).join(', ')
        : 'Sin datos para calcular porcentajes'}>
        <circle cx="100" cy="100" r="78" fill="none" stroke="#f1ebe4" strokeWidth="20" />
        {segments.map((segment, index) => segment.value > 0 && (
          <circle key={segment.label} cx="100" cy="100" r="78" fill="none"
            stroke={segment.color} strokeWidth="20" pathLength="100"
            strokeDasharray={`${percentage(segment.value, total)} ${100 - percentage(segment.value, total)}`}
            strokeDashoffset={-percentage(segments.slice(0, index).reduce((sum, item) => sum + item.value, 0), total)}
            transform="rotate(-90 100 100)" />
        ))}
      </svg>
      <div className="dashboard-donut-label"><strong>{value}</strong><span>{label}</span></div>
    </div>
  );
}

function ChartLegend({ segments, total }: { segments: ChartSegment[]; total: number }) {
  return (
    <ul className="dashboard-legend">
      {segments.map((segment) => (
        <li key={segment.label}>
          <span className="dashboard-legend-label">
            <i style={{ backgroundColor: segment.color }} aria-hidden="true" />{segment.label}
          </span>
          <span className="dashboard-legend-count">{segment.value}</span>
          <strong>{percent(percentage(segment.value, total))}</strong>
        </li>
      ))}
    </ul>
  );
}

function SalesChart({ days }: { days: DailySale[] }) {
  const chartTitle = useId();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const selected = days.find((day) => day.key === selectedKey) ?? days[days.length - 1];
  const width = days.length > 7 ? 1000 : 640;
  const left = 64;
  const top = 20;
  const bottom = 222;
  const step = (width - left - 16) / days.length;
  const max = Math.max(1, ...days.map((day) => day.total));
  const magnitude = 10 ** Math.floor(Math.log10(max));
  const ceiling = Math.ceil(max / magnitude) * magnitude;
  const points = days.map((day, index) => ({
    ...day,
    x: left + step * (index + 0.5),
    y: bottom - (day.total / ceiling) * (bottom - top),
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  const activePoint = points.find((point) => point.key === selected.key)!;

  return (
    <>
      <div className="dashboard-sales-readout" aria-live="polite" aria-atomic="true">
        <span>{selected.date.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        <strong>{money(selected.total)}</strong>
        <span>{selected.count} {selected.count === 1 ? 'venta' : 'ventas'}</span>
      </div>
      <div className="dashboard-chart-scroll">
        <svg className="dashboard-sales-chart" viewBox={`0 0 ${width} 260`}
          style={{ minWidth: days.length > 7 ? 720 : 440 }} role="group" aria-labelledby={chartTitle}>
          <title id={chartTitle}>Ventas por día. Selecciona un punto para consultar el importe.</title>
          {[0, 1, 2, 3, 4].map((tick) => {
            const y = bottom - ((bottom - top) * tick) / 4;
            return (
              <g key={tick} aria-hidden="true">
                <line x1={left} y1={y} x2={width - 16} y2={y} className="dashboard-chart-gridline" />
                <text x={left - 10} y={y + 4} textAnchor="end" className="dashboard-axis-label">
                  ${((ceiling * tick) / 4).toLocaleString('es-AR', { notation: 'compact', maximumFractionDigits: 1 })}
                </text>
              </g>
            );
          })}
          <polygon points={`${points[0].x},${bottom} ${line} ${points[points.length - 1].x},${bottom}`}
            fill="#8e252b" fillOpacity="0.06" aria-hidden="true" />
          <polyline points={line} fill="none" stroke="#8e252b" strokeWidth="3"
            strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" />
          <line x1={activePoint.x} y1={top} x2={activePoint.x} y2={bottom}
            stroke="#8e252b" strokeOpacity="0.25" strokeDasharray="4 4" aria-hidden="true" />
          {points.map((point, index) => (
            <g key={point.key} role="button" tabIndex={0}
              className={`dashboard-chart-point${point.key === selected.key ? ' is-selected' : ''}`}
              aria-label={`${shortDate(point.date)}: ${money(point.total)}, ${point.count} ventas`}
              aria-pressed={point.key === selected.key}
              onFocus={() => setSelectedKey(point.key)}
              onPointerEnter={() => setSelectedKey(point.key)}
              onClick={() => setSelectedKey(point.key)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedKey(point.key);
                }
              }}>
              <rect x={point.x - step / 2} y={top} width={step} height={bottom - top + 4} fill="transparent" />
              <circle cx={point.x} cy={point.y} r="5" />
              {(days.length === 7 || index % 5 === 0 || index === days.length - 1) && (
                <text x={point.x} y="247" textAnchor="middle" className="dashboard-axis-label">{shortDate(point.date)}</text>
              )}
            </g>
          ))}
        </svg>
      </div>
      <p className="dashboard-scroll-hint">Desliza el gráfico para recorrer los días.</p>
      <details className="dashboard-chart-data">
        <summary>Ver importes por día</summary>
        <div className="dashboard-chart-scroll">
          <table>
            <caption className="sr-only">Importes de ventas por día del periodo seleccionado</caption>
            <thead><tr><th scope="col">Día</th><th scope="col">Ventas</th><th scope="col">Importe</th></tr></thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.key}><th scope="row">{shortDate(day.date)}</th><td>{day.count}</td><td>{money(day.total)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
