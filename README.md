# CárnicosPro – Sistema de Ventas e Inventario

Monorepo del proyecto **CárnicosPro**, un sistema web para la gestión de ventas e inventario de indumentaria para la industria cárnica (mandiles, guardapolvos, gorras).

## Nueva contraseña admin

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
- Las contraseñas nuevas se guardan con bcrypt. Las cuentas antiguas que aún tienen una contraseña en texto plano se migran al iniciar sesión correctamente. JWT y permisos en la API están pendientes.

## Puesta en marcha

### 1. XAMPP / MySQL

1. Enciende **MySQL** en XAMPP.
2. Crea la base de datos `carnicospro` en `http://localhost/phpmyadmin` (ya creada).

### 2. Backend (NestJS + MySQL)

```bash
cd backend
npm install
```

Configuración por defecto en `backend/.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=carnicospro
ADMIN_INITIAL_PASSWORD=
CORS_ORIGIN=http://localhost:5173
```

Si la tabla de usuarios está vacía, configura `ADMIN_INITIAL_PASSWORD` en `backend/.env` antes de ejecutar `npm run start:dev`. Genera una contraseña única de 24 caracteres en tu gestor de contraseñas, con mayúsculas, minúsculas, números y símbolos. El seed exige al menos 12 caracteres con esa combinación y admite hasta 72 bytes. TypeORM crea las tablas y el seed guarda la contraseña como hash bcrypt. Después de inicializar la base puedes quitar la variable del archivo.

Prueba: `GET http://localhost:3000/api/health`.

> Si el puerto 3000 está ocupado, cambia `PORT` en `backend/.env` y `VITE_API_URL` en `frontend/.env` al mismo puerto.

### 3. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`. El frontend usa `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

### Comandos útiles

Frontend (`frontend/`):

- `npm run dev` – servidor de desarrollo
- `npm run build` – typecheck + build
- `npm run lint` – ESLint
- `npx tsc -b` – verificación de tipos

Backend (`backend/`):

- `npm run start:dev` – API con recarga automática
- `npm run build` – compilar a `dist/`
- `npm run start:prod` – ejecutar compilado
- `npm run admin:password` – cambiar la contraseña del administrador existente

## Cuentas de prueba

| Usuario | Contraseña | Rol | Origen |
|---|---|---|---|
| `admin` | Definida al inicializar o cambiar la contraseña | Administrador | Seed |
| `vendedor` | `123456` | Empleado | Seed |

La cuenta `vendedor` conserva su contraseña temporal de demostración.

### Cambiar la contraseña del administrador existente

Con MySQL en ejecución, abre una terminal interactiva en `backend/` y ejecuta:

```bash
npm run admin:password
```

Introduce dos veces la contraseña generada en tu gestor. El comando oculta la entrada y actualiza el hash de la cuenta activa `admin` en la base configurada en `backend/.env`. Comprueba el acceso con la clave nueva y confirma que la anterior se rechaza. Para una cuenta existente, el cambio se realiza con este comando.

## Endpoints principales

| Método | Ruta | Uso |
|---|---|---|
| `GET` | `/api/health` | Estado del backend |
| `POST` | `/api/auth/login` | Iniciar sesión |
| `GET/POST/PATCH/DELETE` | `/api/products` | Catálogo (baja lógica) |
| `GET/PATCH` | `/api/stock` | Consultar/ajustar stock |
| `GET/POST` | `/api/orders` | Listar/crear pedidos |
| `PATCH` | `/api/orders/:id/status` | Cambiar estado |
| `DELETE` | `/api/orders/:id` | Baja lógica de pedido |
| `GET/POST/DELETE` | `/api/users` | Cuentas internas (baja lógica) |

## Próximas fases

1. Seguridad: JWT, guards por rol, CAPTCHA y bloqueo por intentos.
2. Recuperación de contraseña y logs de acceso (usuario/IP/evento/navegador/fecha).
3. Reporte PDF.
4. Swagger/Scalar, deploy gratuito, Docker y Kubernetes.
