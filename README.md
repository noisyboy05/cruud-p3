# PharmaDash

Sistema Full Stack de gestión farmacéutica: inventario, ventas, dashboard analítico y copiloto operativo con IA.

## Visión general

PharmaDash centraliza la operación de una farmacia en una sola aplicación web. El backend expone una API REST con reglas de negocio en el dominio; el frontend presenta datos y alertas sin recalcular lógica crítica.

```mermaid
flowchart LR
  subgraph Cliente
    FE[Angular 19 SPA]
  end

  subgraph API
    BE[Express 5 API]
  end

  subgraph Datos
    PG[(PostgreSQL)]
    OR[OpenRouter]
  end

  FE -->|HTTP /api| BE
  BE --> PG
  BE -.->|opcional| OR
```

## Stack tecnológico

| Capa | Tecnología |
|------|------------|
| Frontend | Angular 19 (Standalone), Angular Material, Chart.js, TypeScript strict |
| Backend | Node.js, Express 5, TypeScript strict, Arquitectura Hexagonal |
| Base de datos | PostgreSQL |
| ORM | Prisma |
| IA | OpenRouter (compatible OpenAI API) con fallback Mock |
| Tests backend | Vitest |
| Calidad | ESLint, Prettier |

## Arquitectura del sistema

Monorepo con dos paquetes independientes: `backend/` y `frontend/`.

### Vista hexagonal (backend)

```mermaid
flowchart TB
  subgraph Infrastructure
    HTTP[Controllers / Routes]
    PRISMA[Prisma Repositories]
  end

  subgraph Application
    UC[Use Cases]
    DTO[DTOs / Mappers]
  end

  subgraph Domain
    ENT[Entities / Value Objects]
    SVC[Domain Services]
    PORTS[Ports]
  end

  HTTP --> UC
  UC --> PORTS
  UC --> SVC
  UC --> ENT
  PRISMA -.->|implementa| PORTS
```

Cada módulo vertical sigue el mismo patrón:

```
application/   → use cases, DTOs, mappers
infrastructure/ → HTTP, persistencia Prisma
domain/          → entidades, reglas, puertos compartidos
```

### Módulos backend

```
src/
├── domain/           Entidades, VOs, errores, domain services, puertos
├── medicamentos/     Inventario (CRUD + categorías)
├── ventas/           Registro de ventas (ProcessVenta)
├── dashboard/        KPIs + Top 5 (solo lectura)
├── ai/               Análisis ejecutivo con IA (desacoplado)
├── infrastructure/   HTTP server, Prisma client
└── shared/           Config, mappers HTTP
```

### Módulos frontend

```
src/app/features/
├── inventory/    Medicamentos — listado, filtros, CRUD, alertas
├── sales/        Venta rápida con carrito
└── dashboard/    KPIs, gráfico Top 5, panel AI Operational Insights
```

El frontend **no recalcula** estados de negocio: solo presenta `alertas` y métricas recibidas del API.

## Flujos principales

### Venta con actualización de inventario

```mermaid
sequenceDiagram
  participant U as Usuario
  participant FE as Frontend
  participant API as POST /api/ventas
  participant UC as ProcessVentaUseCase
  participant DB as PostgreSQL

  U->>FE: Procesar venta
  FE->>API: lineas[{ medicamentoId, cantidad }]
  API->>UC: execute()
  UC->>UC: Validar stock (dominio)
  UC->>DB: Transacción Prisma
  Note over DB: venta + líneas + descuento stock
  DB-->>UC: OK
  UC-->>API: VentaRegistrada
  API-->>FE: 200 + total
```

### AI Operational Insights

```mermaid
sequenceDiagram
  participant U as Usuario
  participant FE as Dashboard Panel
  participant API as GET /api/ai/insights
  participant UC as AIInsightUseCase
  participant CTX as AIContextLoader
  participant AI as AIProvider

  U->>FE: Generar análisis
  FE->>API: GET /api/ai/insights
  API->>UC: execute()
  UC->>CTX: Cargar KPIs, inventario, top ventas
  CTX->>UC: contexto real (BD)
  UC->>AI: generateInsight(context)
  alt OPENROUTER_API_KEY configurada
    AI-->>UC: análisis (OpenRouter)
  else sin API key
    AI-->>UC: análisis (Mock)
  end
  UC-->>API: { analysis, provider }
  API-->>FE: 200
```

El módulo `ai/` es **completamente desacoplado**: no modifica inventario, ventas ni dashboard existente.

## Modelo de datos

```mermaid
erDiagram
  Categoria ||--o{ Medicamento : tiene
  Medicamento ||--o{ VentaLinea : vendido_en
  Venta ||--|{ VentaLinea : contiene

  Categoria {
    uuid id
    string nombre
    boolean activa
  }

  Medicamento {
    uuid id
    string sku
    string nombre
    int stock
    decimal precio
    date fechaCaducidad
    datetime deletedAt
  }

  Venta {
    uuid id
    datetime fecha
    decimal total
  }

  VentaLinea {
    uuid id
    int cantidad
    decimal precioUnitario
    decimal subtotal
  }
```

## Reglas de negocio clave

| Regla | Descripción |
|-------|-------------|
| RN-01 | SKU único por medicamento |
| RN-02 | No vender sin stock suficiente |
| RN-03 | Stock crítico cuando `stock < 10` |
| RN-04 | Vencimiento próximo cuando faltan ≤ 30 días |
| RNF-03 | Venta atómica: registro + descuento de stock en una transacción |

Los estados `STOCK_CRITICO` y `VENCIMIENTO_PROXIMO` se calculan en `MedicamentoEstadoService` (dominio).

## Prerrequisitos

- Node.js 20+
- PostgreSQL en ejecución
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

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pharmadash?schema=public"
```

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

API disponible en `http://localhost:3000`

**IA (opcional)** — en `backend/.env`:

```env
OPENROUTER_API_KEY=sk-or-v1-tu-clave
OPENROUTER_MODEL=deepseek/deepseek-chat-v3-0324
```

Sin `OPENROUTER_API_KEY` el sistema usa `MockAIProvider` automáticamente.

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

App disponible en `http://localhost:4200`

> Ambos servidores deben estar activos. CORS configurado para `http://localhost:4200`.

## API REST

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/health` | Health check + conexión DB |
| GET | `/api/medicamentos` | Listado paginado (`page`, `limit`, `nombre`, `categoriaId`) |
| GET | `/api/medicamentos/:id` | Detalle |
| POST | `/api/medicamentos` | Crear |
| PUT | `/api/medicamentos/:id` | Actualizar |
| DELETE | `/api/medicamentos/:id` | Eliminar (soft delete si tiene ventas) |
| GET | `/api/categorias` | Catálogo de categorías |
| POST | `/api/ventas` | Registrar venta multi-línea |
| GET | `/api/dashboard/kpis` | KPIs del día |
| GET | `/api/dashboard/top-medicamentos` | Top medicamentos vendidos (`limit`, default 5) |
| GET | `/api/ai/insights` | Análisis ejecutivo con IA |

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

### Frontend

| Script | Descripción |
|--------|-------------|
| `npm start` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run lint` | ESLint |

## Módulos de la aplicación

| Módulo | Ruta | Descripción |
|--------|------|-------------|
| Inventario | `/medicamentos` | CRUD, filtros, alertas de stock y vencimiento |
| Ventas | `/ventas` | Punto de venta con carrito |
| Dashboard | `/dashboard` | KPIs, gráfico Top 5, copiloto AI |
| AI Insights | Panel en Dashboard | Análisis ejecutivo on-demand |

## Testing

```bash
# Backend
cd backend && npm test

# Frontend
cd frontend && npm run lint && npm run build
```

## Documentación adicional

| Documento | Descripción |
|-----------|-------------|
| `ARCHITECTURE_DECISION_RECORD.md` | Decisiones de arquitectura (ADR) |
| `docs/Prueba_pharmaDash.pdf` | Especificación funcional original |

---

PharmaDash — Gestión farmacéutica Full Stack.
