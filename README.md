# PharmaDash

Sistema Full Stack de gestión farmacéutica — prueba técnica PharmaDash.

## Documentación de gobernanza

| Documento | Descripción |
|-----------|-------------|
| `00_RULES.md` | Reglas de proceso |
| `01_MASTER_PROMPT.md` | Marco maestro |
| `ARCHITECTURE_DECISION_RECORD.md` | Arquitectura (ADR v1.2, decisiones D-01 a D-11) |
| `docs/Prueba_pharmaDash.pdf` | Especificación oficial |

## Stack tecnológico

| Capa | Tecnología |
|------|------------|
| Frontend | Angular 19 (Standalone), Angular Material, Chart.js, TypeScript strict |
| Backend | Node.js, Express 5, TypeScript strict, Arquitectura Hexagonal |
| Base de datos | PostgreSQL (local, sin Docker) |
| ORM | Prisma |
| Tests backend | Vitest (domain services + use cases críticos) |
| Calidad | ESLint, Prettier |

## Arquitectura

Monorepo con dos paquetes: `backend/` y `frontend/`.

### Backend (hexagonal)

```
src/
├── domain/           Entidades, VOs, errores, domain services, puertos
├── medicamentos/     Módulo Inventario (CRUD + categorías)
├── ventas/           Módulo Ventas (ProcessVenta)
├── dashboard/        Módulo Dashboard (KPIs + Top 5, solo lectura)
├── infrastructure/   HTTP server, Prisma client
└── shared/           Config, mappers HTTP
```

Cada módulo vertical sigue: `application/` (use cases, DTOs) → `infrastructure/` (HTTP, Prisma).

### Frontend (feature modules)

```
src/app/features/
├── inventory/    Medicamentos (listado, filtros, CRUD, alertas)
├── sales/        Venta rápida con carrito
└── dashboard/    KPIs + gráfico Top 5
```

El frontend **no recalcula** estados de negocio (D-10): solo presenta `alertas` recibidas del API.

## Prerrequisitos

- Node.js 20+
- PostgreSQL instalado y en ejecución
- npm

## Instalación y ejecución

### 1. Base de datos

```sql
CREATE DATABASE pharmadash;
```

### 2. Backend

```bash
cd backend
copy .env.example .env
```

Ajustar `DATABASE_URL` en `.env`:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pharmadash?schema=public"
```

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

API en `http://localhost:3000`

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

App en `http://localhost:4200`

> Ambos servidores deben estar activos. CORS configurado para `http://localhost:4200`.

## API REST

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/health` | Health check + conexión DB |
| GET | `/api/medicamentos` | Listado paginado (`page`, `limit`, `nombre`, `categoriaId`) |
| GET | `/api/medicamentos/:id` | Detalle |
| POST | `/api/medicamentos` | Crear |
| PUT | `/api/medicamentos/:id` | Actualizar |
| DELETE | `/api/medicamentos/:id` | Eliminar (soft si tiene ventas) |
| GET | `/api/categorias` | Catálogo de categorías |
| POST | `/api/ventas` | Registrar venta multi-línea |
| GET | `/api/dashboard/kpis` | KPIs del día |
| GET | `/api/dashboard/top-medicamentos` | Top medicamentos vendidos (`limit`, default 5) |

## Scripts útiles

### Backend

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Servidor en modo desarrollo (tsx watch) |
| `npm run build` | Compilar TypeScript |
| `npm run start` | Ejecutar build compilado |
| `npm run test` | Tests unitarios (Vitest) |
| `npm run lint` | ESLint |
| `npm run prisma:migrate` | Aplicar migraciones |
| `npm run prisma:seed` | Cargar categorías y medicamentos de ejemplo |

> **Seed:** elimina ventas y medicamentos existentes antes de cargar datos demo. Seguro para re-ejecutar en desarrollo.

## Módulos implementados

| Módulo | Rutas FE | Estado |
|--------|----------|--------|
| Inventario | `/medicamentos` | Cerrado |
| Ventas | `/ventas` | Cerrado |
| Dashboard | `/dashboard` | Cerrado |

## Testing

```bash
# Backend — reglas de dominio y use cases críticos
cd backend && npm test

# Frontend — lint y build
cd frontend && npm run lint && npm run build
```

## Fases del proyecto

| Fase | Estado |
|------|--------|
| Fase 0 — Análisis + ADR | Cerrada |
| Fase 1 — Foundation | Cerrada |
| Fase 2 — Dominio | Cerrada |
| Módulo Inventario E2E | Cerrado |
| Módulo Ventas E2E | Cerrado |
| Módulo Dashboard E2E | Cerrado |
| Fase de cierre | Cerrada |

## Preguntas probables de sustentación

1. **¿Por qué arquitectura hexagonal?** Separa reglas de negocio (RN-01 a RN-04) de HTTP y Prisma; facilita pruebas y sustentación por capas.
2. **¿Dónde viven los estados STOCK_CRITICO y VENCIMIENTO_PROXIMO?** En `MedicamentoEstadoService` (dominio). El frontend solo muestra badges (D-10).
3. **¿Cómo garantizan consistencia en ventas (RNF-03)?** `ProcessVentaUseCase` valida en dominio; `PrismaVentaTransactionRepository` ejecuta venta + líneas + descuento de stock en una transacción Prisma.
4. **¿Qué pasa si el stock no alcanza (RN-02)?** Se lanza `StockInsuficienteError` → HTTP 422; no se modifica inventario.
5. **¿Por qué soft delete en medicamentos con ventas (D-05)?** Preserva integridad referencial del historial de `venta_lineas`.
6. **¿Por qué un use case por operación de escritura (D-11)?** `CreateMedicamento`, `UpdateMedicamento`, `DeleteMedicamento` y `ProcessVenta` son independientes; evita acoplamiento de orquestación.
7. **¿Cómo se calculan los ingresos del día (RF-07, D-09)?** `SUM(ventas.total)` filtrado por rango del día actual del servidor.
8. **¿Cuál es el alcance del Top 5 (D-03)?** Histórico completo de `venta_lineas`, no solo el día actual.
9. **¿Por qué PostgreSQL y no MongoDB?** Transacciones ACID, FK, UNIQUE para SKU (RN-01) y consistencia inventario-ventas.
10. **¿Cómo se evita duplicar lógica de categorías (D-06)?** Catálogo formal `Categoria` con `GET /api/categorias`; medicamento referencia `categoriaId`.

## Checklist de requisitos (documento oficial)

| ID | Requisito | Estado |
|----|-----------|--------|
| RF-01 | Listado paginado de medicamentos | Cumplido |
| RF-02 | Filtros por nombre y categoría | Cumplido |
| RF-03 | CRUD de medicamentos | Cumplido |
| RF-04 | Alertas visuales stock crítico / vencimiento | Cumplido |
| RF-05 | Registro de ventas | Cumplido |
| RF-06 | Actualización de inventario al vender | Cumplido |
| RF-07 | KPIs del dashboard | Cumplido |
| RF-08 | Top 5 medicamentos + gráfico | Cumplido |
| RN-01 | SKU único | Cumplido |
| RN-02 | Validación de stock en venta | Cumplido |
| RN-03 | Stock crítico (< 10) | Cumplido |
| RN-04 | Vencimiento próximo (≤ 30 días) | Cumplido |
| RNF-01 | Angular + Node + TypeScript | Cumplido |
| RNF-02 | PostgreSQL relacional | Cumplido |
| RNF-03 | Transaccionalidad en ventas | Cumplido |
| RNF-04 | Validación de entrada | Cumplido |

---

PharmaDash — Prueba técnica Full Stack.
