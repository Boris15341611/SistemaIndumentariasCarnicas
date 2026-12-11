# CárnicosPro – Sistema de Ventas e Inventario

Monorepo del proyecto **CárnicosPro**, un sistema web para la gestión de ventas e inventario de indumentaria para la industria cárnica (mandiles, guardapolvos, gorras).

## Contraseña Admin

admin: A!76nyEmylYvF5hyANO57HI3LZH


## Objetivo

Desarrollar una aplicación web para el control de ventas e inventario de indumentaria para la industria cárnica, con catálogo público, cuentas de cliente y operación interna por roles.

## Alcance

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS.
- **Backend**: NestJS (API REST) + TypeORM.
- **Base de datos**: MySQL/MariaDB, compatible con **XAMPP**.
- **Roles**:
  - `cliente`: cuenta existente que puede comprar y confirmar pedidos.
  - `empleado`: cuenta interna creada por el admin; gestiona pedidos.
  - `admin`: gestiona productos, stock, pedidos y cuentas internas.
- **Seguridad prevista**: hash de contraseñas, JWT, roles/permisos reales, CAPTCHA, bloqueo por intentos, recuperación de contraseña y log de acceso.
- **Entregables previstos**: reporte PDF, Swagger/Scalar, GitHub, deploy, Docker y Kubernetes.

## Estructura del monorepo

```text
.
├── frontend/        # Aplicación React + TypeScript + Vite
├── backend/         # API NestJS + TypeORM + MySQL
├── AGENTS.md        # Guía para agentes/herramientas de desarrollo
├── MEMORY.md        # Estado y decisiones del proyecto
├── .env.example     # Plantilla de variables de entorno
└── README.md
```

## Estado actual

- Frontend conectado al backend real por HTTP (`frontend/src/services/api.ts`).
- El inicio de sesión es obligatorio antes de ingresar al sistema; no existe registro público.
- Las cuentas nuevas se crean desde la pestaña Empleados del panel de administración.
- **Carrito → Pedido**: el cliente agrega/quita productos y confirma el pedido; el stock se descuenta en MySQL.
- Panel interno: admin gestiona productos, stock, pedidos y empleados; empleado gestiona pedidos.
- **Panel → Resumen**: ventas diarias de los últimos 7/30 días, indicadores de importe/ticket promedio y gráficos de porcentajes de pedidos e inventario.
- Las ventas incluyen pedidos activos confirmados o entregados, agrupados por fecha de creación en hora local. Pendientes/cancelados solo cuentan en la distribución de estados. El stock muestra el inventario actual, independiente del periodo.
- Datos iniciales (solo con tablas vacías): usuarios `admin`/`vendedor` y 5 productos de ejemplo.
- Pendiente de seguridad real: las contraseñas se guardan en **texto plano** (solo desarrollo, sin JWT todavía).

## Puesta en marcha

### 1. XAMPP / MySQL

1. Enciende **MySQL** en XAMPP.
