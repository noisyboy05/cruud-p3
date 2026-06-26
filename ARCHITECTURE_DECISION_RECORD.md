# ARCHITECTURE_DECISION_RECORD.md

# PharmaDash — Architecture Decision Record

| Campo | Valor |
|-------|-------|
| **Proyecto** | PharmaDash |
| **Versión ADR** | 1.2 |
| **Fase** | 0 — Análisis y Arquitectura (**CERRADA**) |
| **Estado** | Aprobado — decisiones D-01 a D-11 congeladas |
| **Fase 0 cerrada** | Aprobación final del desarrollador |
| **Última actualización** | Decisiones D-01 a D-11 oficialmente aprobadas |
| **Fuente de verdad** | `docs/Prueba_pharmaDash.pdf` |
| **Gobernanza** | `00_RULES.md`, `01_MASTER_PROMPT.md` |

---

## 1. Objetivo del proyecto

Construir una aplicación Full Stack para gestión farmacéutica que permita:

- Administrar el inventario de medicamentos (listado paginado, filtros, CRUD y alertas visuales).
- Registrar ventas con actualización consistente del inventario.
- Visualizar métricas operativas en un dashboard (KPIs y gráfico Top 5).

La solución debe cumplir los requisitos funcionales y no funcionales del documento oficial, ser mantenible, escalable y defendible en sustentación técnica.

---

## 2. Arquitectura seleccionada

### 2.1 Estilo general

**Arquitectura Hexagonal (Ports & Adapters)** en el backend, con **desarrollo incremental por módulos verticales** (Inventario → Ventas → Dashboard).

### 2.2 Capas backend

```
┌─────────────────────────────────────────────────────────────┐
│                    Driving Adapters                         │
│         HTTP Controllers · DTOs · Request Validators        │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                   Application Layer                         │
│              Use Cases (orchestration only)                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                     Domain Layer                            │
│   Entities · Value Objects · Domain Services · Domain Errors│
│              Repository Ports (interfaces)                    │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                   Driven Adapters                           │
│        Prisma Repositories · PostgreSQL · Mappers           │
└─────────────────────────────────────────────────────────────┘
```

### 2.3 Frontend

**Angular** organizado por **feature modules** alineados a los módulos de negocio:

- `inventory` — medicamentos
- `sales` — venta rápida
- `dashboard` — KPIs y gráficos
- `shared` — componentes reutilizables (badges de estado, dialogs, snackbars, skeletons)
- `core` — interceptors, configuración, servicios transversales

Comunicación con backend vía servicios HTTP tipados. Estado local con **Signals** donde aplique; **RxJS** para flujos asíncronos y composición.

---

## 3. Justificación

### 3.1 ¿Por qué Arquitectura Hexagonal?

| Criterio | Beneficio para PharmaDash |
|----------|---------------------------|
| Separación dominio / infraestructura | Las reglas RN-01 a RN-04 y la consistencia de ventas (RNF-03) viven en dominio, no en controllers ni Prisma |
| Testabilidad | Use cases y domain services se prueban sin HTTP ni base de datos |
| Sustentación | Cada capa tiene responsabilidad clara y defendible |
| Alineación con `01_MASTER_PROMPT.md` | Stack backend explícitamente definido como hexagonal |

### 3.2 ¿Por qué no otras arquitecturas?

| Alternativa | Motivo de descarte |
|-------------|-------------------|
| MVC monolítico en controllers | Mezcla lógica de negocio con HTTP; dificulta pruebas y viola REGLA 6 |
| Microservicios | Complejidad innecesaria para el alcance de la prueba (REGLA 11) |
| Clean Architecture sin puertos explícitos | Hexagonal es equivalente pero más explícita para adapters de Prisma y HTTP |

### 3.3 Ventajas para esta prueba

- El módulo de **Ventas** requiere transaccionalidad (RNF-03, RN-02): el dominio orquesta validación; el adaptador de persistencia ejecuta transacción atómica.
- Los **estados de negocio** (Crítico, Próximo a vencer) se calculan en dominio una sola vez y se reutilizan en inventario, dashboard, KPIs y filtros.
- Permite entregar **módulos E2E** independientes sin romper capas.

### 3.4 Riesgos de la arquitectura

| Riesgo | Mitigación |
|--------|------------|
| Sobrecarga de capas para CRUD simple | Use cases delgados; complejidad solo donde hay reglas (ventas, estados) |
| Duplicación DTO ↔ Domain | Mappers explícitos en adapters; no exponer entidades Prisma |
| Curva de carpetas | Estructura documentada y consistente desde Fase 1 |

---

## 4. Stack tecnológico

| Capa | Tecnología | Fuente |
|------|------------|--------|
| Frontend | Angular (última estable), TypeScript, Angular Material | RNF-01, `01_MASTER_PROMPT.md` |
| Backend | Node.js, TypeScript, Hexagonal | RNF-01, `01_MASTER_PROMPT.md` |
| Base de datos | **PostgreSQL** (relacional) | `01_MASTER_PROMPT.md` |
| ORM | **Prisma** | `01_MASTER_PROMPT.md` |
| Gráficos | **Chart.js** (integración directa en Angular) | RF-08, D-08 |
| Testing | Jest/Vitest (backend), Jasmine/Karma o Jest (frontend) | `01_MASTER_PROMPT.md` |
| Calidad | ESLint, Prettier, TypeScript strict | `01_MASTER_PROMPT.md` |

### 4.1 Justificación PostgreSQL (RNF-02)

El documento permite elección libre. Se propone **PostgreSQL** porque:

- Ventas + inventario requieren **transacciones ACID** (RNF-03, RN-02).
- Relaciones claras: medicamento ↔ líneas de venta.
- Restricción de unicidad de SKU (RN-01) nativa con `UNIQUE`.
- Alineado con decisión ya definida en `01_MASTER_PROMPT.md`.

**Alternativas descartadas:**

- **MongoDB**: transacciones multi-documento posibles pero modelo relacional más natural para ventas con integridad referencial.
- **SQLite**: válido para prueba local, pero PostgreSQL es estándar para demostrar migraciones y entorno profesional.

---

## 5. Modelo de dominio

### 5.1 Entidades principales

#### Categoria (entidad — catálogo)

| Atributo | Tipo | Notas |
|----------|------|-------|
| `id` | UUID / string | Identificador interno |
| `nombre` | string | Único en catálogo — evita duplicados (D-06) |
| `activa` | boolean | Permite desactivar sin borrar referencias |

> Catálogo formal de categorías para garantizar consistencia en filtros (RF-02) y formularios. Un medicamento **debe** pertenecer a una categoría existente.

#### Medicamento (agregado raíz — Inventario)

| Atributo | Tipo | Notas |
|----------|------|-------|
| `id` | UUID / string | Identificador interno |
| `sku` | string | Código de barras / SKU — único (RN-01) |
| `nombre` | string | Filtro RF-02 |
| `categoriaId` | string | FK lógica → `Categoria` (D-06) |
| `stock` | number (entero ≥ 0) | Cantidad disponible |
| `precio` | Money / decimal | Obligatorio — ingresos RF-07 (D-02) |
| `fechaCaducidad` | Date | Para RN-04 |
| `deletedAt` | DateTime \| null | Soft delete cuando tiene ventas (D-05) |

#### Venta (agregado raíz — Ventas)

| Atributo | Tipo | Notas |
|----------|------|-------|
| `id` | UUID / string | |
| `fecha` | DateTime | Fecha de registro (servidor) |
| `lineas` | VentaLinea[] | Lista de ítems vendidos |
| `total` | Money | Suma de líneas |

#### VentaLinea (entidad hija)

| Atributo | Tipo | Notas |
|----------|------|-------|
| `medicamentoId` | string | FK lógica |
| `cantidad` | number | |
| `precioUnitario` | Money | Snapshot al momento de venta |
| `subtotal` | Money | cantidad × precioUnitario |

### 5.2 Value Objects

| Value Object | Propósito |
|--------------|-----------|
| `Money` | Montos de venta e ingresos |
| `Sku` | Validación formato + unicidad |
| `StockQuantity` | Entero no negativo |
| `CategoriaId` | Referencia tipada al catálogo |

### 5.3 Estados de negocio (explícitos — no strings dispersos)

Enum / value object `MedicamentoEstadoOperativo` (puede tener múltiples flags):

| Estado | Regla | Uso |
|--------|-------|-----|
| `STOCK_NORMAL` | stock ≥ 10 y no próximo a vencer | UI, filtros |
| `STOCK_CRITICO` | stock < 10 (RN-03) | RF-04, RF-07, alertas |
| `VENCIMIENTO_PROXIMO` | caducidad ≤ 30 días (RN-04) | RF-04, RF-07, alertas |

> Un medicamento puede ser simultáneamente `STOCK_CRITICO` y `VENCIMIENTO_PROXIMO`. El cálculo es responsabilidad exclusiva del **Domain Service** `MedicamentoEstadoService` (**D-10**). El frontend **solo representa** los estados recibidos desde la API; no recalcula umbrales ni fechas.

### 5.4 Agregados

| Agregado | Raíz | Invariantes |
|----------|------|-------------|
| Inventario | `Medicamento` | SKU único; stock ≥ 0; fechas válidas; categoría existente |
| Catálogo | `Categoria` | Nombre único |
| Venta | `Venta` | Al menos una línea; stock suficiente por ítem (RN-02); actualización atómica de inventario |

### 5.5 Casos de uso (Application Layer)

> **D-11:** Cada operación de escritura tiene su **propio Use Case independiente**. No se comparte lógica de orquestación entre operaciones. Los domain services son reutilizables; los use cases de escritura no.

**Inventario — lectura**

| Use Case | RF |
|----------|-----|
| `ListMedicamentos` | RF-01, RF-02 |
| `GetMedicamentoById` | RF-03 |
| `ListCategorias` | RF-02 (filtro y formularios) |

**Inventario — escritura (independientes — D-11)**

| Use Case | RF / Decisiones |
|----------|-----------------|
| `CreateMedicamento` | RF-03, RN-01 — use case propio |
| `UpdateMedicamento` | RF-03, RN-01 — use case propio |
| `DeleteMedicamento` | RF-03, D-05 — use case propio; soft delete si tiene ventas, hard delete si no |

**Ventas — escritura (independiente — D-11)**

| Use Case | RF / RN |
|----------|---------|
| `ProcessVenta` | RF-05, RF-06, RN-02, RNF-03, D-04 — use case propio; venta multi-ítem vía carrito |

**Dashboard**

| Use Case | RF |
|----------|-----|
| `GetDashboardKpis` | RF-07 |
| `GetTopMedicamentosVendidos` | RF-08 |

### 5.6 Domain Services

| Servicio | Responsabilidad |
|----------|-----------------|
| `MedicamentoEstadoService` | Calcular estados RN-03, RN-04 |
| `VentaValidationService` | Validar stock suficiente por línea y venta completa (RN-02) |
| `VentaPricingService` | Calcular total e ingresos |

### 5.7 Puertos (interfaces)

| Puerto | Implementación |
|--------|----------------|
| `MedicamentoRepository` | `PrismaMedicamentoRepository` |
| `CategoriaRepository` | `PrismaCategoriaRepository` |
| `VentaRepository` | `PrismaVentaRepository` |
| `UnitOfWork` / `TransactionManager` | Transacción Prisma para venta + stock |
| `DashboardQueryPort` | Consultas de lectura optimizadas (KPIs, Top 5) |

### 5.8 Adaptadores

| Tipo | Adaptador |
|------|-----------|
| Driving | `MedicamentoController`, `VentaController`, `DashboardController` |
| Driven | Repositorios Prisma, mappers dominio ↔ persistencia |

---

## 6. Modelo conceptual de base de datos

> Diseño conceptual. **No es `schema.prisma`.** Aprobado con decisiones D-01 a D-11.

### 6.1 Entidades y relaciones

```
Categoria (1) ──────< (N) Medicamento (1) ──────< (N) VentaLinea (N) >────── (1) Venta
```

### 6.2 Tabla conceptual: `categorias`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| id | PK | NOT NULL |
| nombre | VARCHAR | UNIQUE, NOT NULL (D-06) |
| activa | BOOLEAN | NOT NULL, DEFAULT true |
| created_at | TIMESTAMP | NOT NULL |
| updated_at | TIMESTAMP | NOT NULL |

### 6.3 Tabla conceptual: `medicamentos`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| id | PK | NOT NULL |
| sku | VARCHAR | UNIQUE, NOT NULL (RN-01) |
| nombre | VARCHAR | NOT NULL |
| categoria_id | FK → categorias | NOT NULL (D-06) |
| stock | INTEGER | NOT NULL, CHECK (stock >= 0) |
| precio | DECIMAL(10,2) | NOT NULL (D-02) |
| fecha_caducidad | DATE | NOT NULL |
| deleted_at | TIMESTAMP | NULL — soft delete (D-05) |
| created_at | TIMESTAMP | NOT NULL |
| updated_at | TIMESTAMP | NOT NULL |

### 6.4 Tabla conceptual: `ventas`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| id | PK | NOT NULL |
| fecha | TIMESTAMP | NOT NULL, default servidor |
| total | DECIMAL(10,2) | NOT NULL |

### 6.5 Tabla conceptual: `venta_lineas`

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| id | PK | NOT NULL |
| venta_id | FK → ventas | NOT NULL |
| medicamento_id | FK → medicamentos | NOT NULL |
| cantidad | INTEGER | NOT NULL, CHECK (cantidad > 0) |
| precio_unitario | DECIMAL(10,2) | NOT NULL (snapshot) |
| subtotal | DECIMAL(10,2) | NOT NULL |

### 6.6 Cardinalidades

- Una `Categoria` agrupa muchos `Medicamento`.
- Un `Medicamento` pertenece a exactamente una `Categoria`.
- Un `Medicamento` puede aparecer en muchas `VentaLinea`.
- Una `Venta` tiene una o más `VentaLinea`.
- Cada `VentaLinea` pertenece a exactamente una `Venta` y un `Medicamento`.

### 6.7 Restricciones y validaciones

| Regla | Implementación conceptual |
|-------|---------------------------|
| RN-01 | `UNIQUE (sku)` |
| RN-02 | Transacción: verificar stock → insertar venta + líneas → decrementar stock; rollback si falla |
| RN-03 / RN-04 | Calculados en dominio (`MedicamentoEstadoService`); no columnas persistidas (D-10) |
| D-05 | Si medicamento tiene ventas → `deleted_at` (soft delete); si no → eliminación física |
| RNF-03 | `BEGIN … COMMIT` en `ProcessVenta` |
| RNF-04 | Validación en DTO + dominio antes de persistir |

### 6.8 Índices propuestos

- `categorias (nombre)` — UNIQUE
- `medicamentos (sku)` — UNIQUE
- `medicamentos (nombre)` — búsqueda RF-02
- `medicamentos (categoria_id)` — filtro RF-02
- `medicamentos (deleted_at)` — excluir eliminados en listados
- `venta_lineas (medicamento_id)` — Top 5 RF-08
- `ventas (fecha)` — ingresos del día RF-07

---

## 7. Diseño frontend (análisis)

### 7.1 Pantallas

| Ruta | Pantalla | RF |
|------|----------|-----|
| `/medicamentos` | Listado paginado con filtros y alertas visuales | RF-01, RF-02, RF-04 |
| `/medicamentos/nuevo` | Crear medicamento | RF-03 |
| `/medicamentos/:id/editar` | Editar medicamento | RF-03 |
| `/ventas` | Venta rápida con carrito temporal | RF-05, RF-06 |
| `/dashboard` | KPIs + gráfico Top 5 | RF-07, RF-08 |

### 7.2 Layout y navegación

- **Shell** con sidebar o top nav: Inventario · Ventas · Dashboard
- Responsive (requisito UX de `01_MASTER_PROMPT.md`)

### 7.3 Componentes clave (sin implementar)

| Componente | Responsabilidad |
|------------|-----------------|
| `MedicamentoTable` | Tabla paginada, badges de estado |
| `MedicamentoForm` | CRUD form con validaciones |
| `MedicamentoFilters` | Nombre + selector de categoría (catálogo) |
| `CategoriaSelect` | Selector alimentado por `ListCategorias` |
| `VentaRapidaForm` | Búsqueda, cantidad, carrito |
| `VentaCarrito` | Lista temporal pre-procesamiento |
| `DashboardKpiCards` | Tres indicadores RF-07 |
| `TopMedicamentosChart` | Chart.js — barras o pastel RF-08 (D-08) |
| `EstadoBadge` | Solo presentación de estados recibidos del backend (D-10) |
| `ConfirmDialog`, `Snackbar`, `SkeletonLoader`, `EmptyState` | UX (`01_MASTER_PROMPT.md`) |

### 7.4 Flujo de usuario

1. Usuario carga medicamentos → ve alertas visuales en filas críticas.
2. Usuario crea/edita medicamentos → validación + feedback.
3. Usuario va a Ventas → busca medicamento → agrega cantidades al carrito → confirma → sistema procesa o rechaza (RN-02).
4. Usuario consulta Dashboard → KPIs del día + Top 5 histórico.

---

## 8. Diseño backend (análisis)

### 8.1 Endpoints propuestos (contrato preliminar)

| Método | Ruta | Use Case |
|--------|------|----------|
| GET | `/api/medicamentos` | `ListMedicamentos` (page=1, limit=10 por defecto — D-07) |
| GET | `/api/medicamentos/:id` | `GetMedicamentoById` |
| POST | `/api/medicamentos` | `CreateMedicamento` (D-11) |
| PUT | `/api/medicamentos/:id` | `UpdateMedicamento` (D-11) |
| DELETE | `/api/medicamentos/:id` | `DeleteMedicamento` (D-11, D-05) |
| GET | `/api/categorias` | `ListCategorias` |
| POST | `/api/ventas` | `ProcessVenta` (D-11, D-04) |
| GET | `/api/dashboard/kpis` | `GetDashboardKpis` (ingresos día servidor — D-09) |
| GET | `/api/dashboard/top-medicamentos` | `GetTopMedicamentosVendidos` (histórico completo — D-03) |

### 8.2 DTOs (entrada/salida)

- `CreateMedicamentoDto` (categoriaId, sku, nombre, stock, precio, fechaCaducidad), `UpdateMedicamentoDto`, `MedicamentoResponseDto`
- `ListMedicamentosQueryDto` (page, limit, nombre, categoriaId)
- `ListCategoriasResponseDto`
- `MedicamentoResponseDto` incluye `estados: string[]` calculados en dominio (D-10)
- `ProcessVentaDto` (lineas: medicamentoId, cantidad)
- `DashboardKpisDto`, `TopMedicamentoDto[]`

### 8.3 Middlewares

- Error handler global → mapeo de `DomainError` a HTTP (ej. 409 SKU duplicado, 422 stock insuficiente)
- Request validation middleware (tipos, obligatoriedad — RNF-04)
- CORS (desarrollo local)

### 8.4 Códigos HTTP propuestos

| Escenario | Código |
|-----------|--------|
| SKU duplicado (RN-01) | 409 Conflict |
| Stock insuficiente (RN-02) | 422 Unprocessable Entity |
| Validación de entrada (RNF-04) | 400 Bad Request |
| Recurso no encontrado | 404 Not Found |
| Venta exitosa | 201 Created |

---

## 9. Riesgos

### 9.1 Técnicos

| ID | Riesgo | Impacto | Mitigación |
|----|--------|---------|------------|
| RT-01 | Condición de carrera en ventas concurrentes | Stock negativo o inconsistente | Transacción DB + `SELECT FOR UPDATE` o equivalente Prisma |
| RT-02 | Cálculo de estados duplicado FE/BE | Inconsistencia visual | **Mitigado por D-10** — solo dominio calcula; FE presenta |
| RT-03 | Librería de gráficos no definida en PDF | Retrabajo | **Mitigado por D-08** — Chart.js |
| RT-04 | Nombre de archivo PDF distinto al esperado | Confusión documental | Renombrar a `PRUEBA_TECNICA_PHARMADASH.pdf` en Fase 1 |

### 9.2 Funcionales

| ID | Riesgo | Impacto | Mitigación |
|----|--------|---------|------------|
| RF-01 | Campo `precio` no explícito en PDF | No se pueden calcular ingresos RF-07 | **Mitigado por D-02** |
| RF-02 | Alcance temporal del Top 5 no definido | Gráfico incorrecto | **Mitigado por D-03** — histórico completo |
| RF-03 | Semántica de DELETE con historial de ventas | Pérdida de integridad referencial | **Mitigado por D-05** — soft delete con ventas |
| RF-04 | Venta multi-ítem no explícita | Implementación incompleta | **Mitigado por D-04** — carrito multi-ítem |
| RF-05 | Categorías inconsistentes en filtros | Datos duplicados o erróneos | **Mitigado por D-06** — catálogo formal |

### 9.3 Arquitectónicos

| ID | Riesgo | Impacto | Mitigación |
|----|--------|---------|------------|
| RA-01 | Lógica de estados en frontend | Viola REGLA 6 | **Mitigado por D-10** — solo presentación |
| RA-04 | Use cases de escritura acoplados | Difícil de probar y mantener | **Mitigado por D-11** — un use case por operación |
| RA-02 | Prisma en dominio | Acoplamiento | Prisma solo en adapters |
| RA-03 | Dashboard queries en use cases de escritura | Mezcla CQRS | `DashboardQueryPort` separado |

---

## 10. Decisiones arquitectónicas aprobadas

| ID | Decisión | Resolución | Estado |
|----|----------|------------|--------|
| D-01 | Base de datos | PostgreSQL + Prisma | ✅ Aprobado |
| D-02 | Campo precio | `precio` obligatorio en `Medicamento` para RF-07 | ✅ Aprobado |
| D-03 | Top 5 período | Histórico completo de ventas | ✅ Aprobado |
| D-04 | Venta multi-ítem | Carrito temporal con múltiples líneas por venta | ✅ Aprobado |
| D-05 | Eliminación medicamento | Soft delete (`deleted_at`) si tiene ventas; hard delete si no | ✅ Aprobado |
| D-06 | Categoría | **Catálogo formal** — entidad `Categoria` con nombre único; medicamento referencia `categoriaId` | ✅ Aprobado (ajustado) |
| D-07 | Paginación default | `page=1`, `limit=10` | ✅ Aprobado |
| D-08 | Gráfico | **Chart.js** integrado en Angular | ✅ Aprobado |
| D-09 | Ingresos del día | Fecha del **servidor** para acumulado diario RF-07 | ✅ Aprobado |
| D-10 | Estados de negocio | Cálculo **exclusivo en Dominio** (`MedicamentoEstadoService`); frontend solo representa | ✅ Aprobado |
| D-11 | Use Cases de escritura | Cada operación de escritura (Crear, Actualizar, Eliminar, Registrar Venta) tiene **su propio Use Case independiente**; no compartir lógica de orquestación entre operaciones | ✅ Aprobado |

### 10.1 Detalle D-06 — Catálogo de categorías

- Entidad `Categoria` con `nombre` único.
- `Medicamento.categoriaId` obligatorio — no se acepta texto libre.
- Endpoint `GET /api/categorias` para filtros y formularios.
- Seed inicial con categorías farmacéuticas de ejemplo.
- Evita duplicados ("Analgésicos" vs "analgésicos") y garantiza consistencia en RF-02.

### 10.2 Detalle D-10 — Estados solo en dominio

```
Dominio (MedicamentoEstadoService)
  → calcula STOCK_CRITICO / VENCIMIENTO_PROXIMO (RN-03, RN-04)
  → API incluye estados en response DTO
Frontend (EstadoBadge)
  → renderiza según estados recibidos
  → PROHIBIDO recalcular umbrales o fechas en Angular
```

### 10.3 Detalle D-11 — Use Cases de escritura independientes

| Use Case | Independiente | Comparte con otros |
|----------|---------------|-------------------|
| `CreateMedicamento` | Sí | Solo domain services (no lógica de otro UC) |
| `UpdateMedicamento` | Sí | Solo domain services |
| `DeleteMedicamento` | Sí | Solo domain services |
| `ProcessVenta` | Sí | Solo domain services |

**Prohibido:** clase base `BaseWriteUseCase`, `SaveMedicamento` genérico, o funciones compartidas que orquesten más de una operación de escritura.

---

## 11. Patrones candidatos

| Patrón | Uso |
|--------|-----|
| Hexagonal Architecture | Estructura general backend |
| Repository | Abstracción de persistencia |
| Unit of Work | Transacción de venta (RNF-03) |
| DTO | Contratos HTTP |
| Mapper | Dominio ↔ Persistencia ↔ API |
| Domain Service | Cálculo de estados y validación de ventas |
| Feature Modules (Angular) | Organización frontend |
| Smart/Dumb Components | Separación UI / lógica de presentación |
| CQRS ligero | Dashboard queries separadas de comandos de escritura |

---

## 12. Estrategia de testing

| Nivel | Alcance | Herramienta |
|-------|---------|-------------|
| Unit | Domain services, use cases (mocks de puertos) | Jest/Vitest |
| Integration | Repositorios Prisma + PostgreSQL test | Jest + DB test |
| API | Endpoints críticos (venta, CRUD) | Supertest |
| Frontend unit | Componentes y servicios | Jasmine/Jest |
| Smoke | Flujos E2E manuales por fase | Checklist por módulo |

**Casos críticos obligatorios:**

- RN-01: SKU duplicado rechazado
- RN-02: venta rechazada sin modificar stock
- RN-03/RN-04: estados calculados correctamente
- RNF-03: rollback si falla venta a mitad de transacción
- RF-07: ingresos solo del día actual
- RF-08: Top 5 correcto con datos seed

---

## 13. Estrategia de despliegue local

| Componente | Método |
|------------|--------|
| PostgreSQL | Docker Compose |
| Backend | `npm run dev` — puerto 3000 (propuesto) |
| Frontend | `ng serve` — puerto 4200 |
| Variables | `.env` (DATABASE_URL, PORT, CORS_ORIGIN) |
| Migraciones | `prisma migrate dev` |
| Seed | Categorías de ejemplo + medicamentos en distintos estados + ventas históricas para dashboard |

---

## 14. Estrategia de sustentación

Preparar narrativa por capas:

1. **Problema de negocio** → farmacia necesita inventario, ventas y métricas.
2. **Decisiones arquitectónicas** → hexagonal por separación de reglas y testabilidad.
3. **Reglas críticas** → demostrar RN-01 a RN-04 con pruebas y flujo en vivo.
4. **Consistencia** → explicar transacción de venta con diagrama de secuencia.
5. **Estados** → cálculo en dominio (D-10); FE solo presenta.
6. **Use Cases** → un UC por operación de escritura (D-11).
7. **Categorías** → catálogo formal vs texto libre (D-06).
8. **Trade-offs** → PostgreSQL vs NoSQL, complejidad hexagonal vs velocidad.

---

## 15. Roadmap de desarrollo (por módulos E2E)

```
Fase 1 — Setup
  Angular + Backend + PostgreSQL + Prisma + ESLint + Prettier + Docker

Fase 2 — Modelo de dominio
  Entidades, VOs, estados, domain services, puertos (sin HTTP)

Fase 3 — Módulo Inventario (E2E)
  Backend: CRUD + paginación + filtros + estados
  Frontend: listado, formularios, alertas RF-04
  Persistencia: tablas categorias + medicamentos
  Testing + Smoke

Fase 4 — Módulo Ventas (E2E)
  Backend: ProcessVenta transaccional
  Frontend: venta rápida + carrito
  Persistencia: ventas + venta_lineas
  Testing + Smoke

Fase 5 — Dashboard (E2E)
  Backend: KPIs + Top 5
  Frontend: cards + gráfico
  Testing + Smoke

Fase 6 — UX/UI
  Skeletons, empty states, dialogs, snackbars, responsive, consistencia visual

Fase 7 — Testing, documentación, sustentación
  Cobertura, README, guía de despliegue, preguntas frecuentes
```

---

## 16. Referencias

- `docs/Prueba_pharmaDash.pdf` — especificación oficial
- `00_RULES.md` — reglas de proceso
- `01_MASTER_PROMPT.md` — stack y metodología

---

*ADR v1.2 — Fase 0 **CERRADA**. Decisiones D-01 a D-11 congeladas. Modificaciones requieren justificación de impacto arquitectónico y nueva aprobación. Siguiente paso: Fase 1 Foundation (`03_PHASE_1.md`) — pendiente de aprobación antes de implementar.*
