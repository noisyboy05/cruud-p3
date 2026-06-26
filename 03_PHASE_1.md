# 03_PHASE_1.md

# PHASE 1 — Foundation (Setup)

## Estado de la fase

| Campo | Valor |
|-------|-------|
| **Fase anterior** | Fase 0 — **CERRADA** |
| **ADR vigente** | v1.2 — decisiones D-01 a D-11 congeladas |
| **Estado de esta fase** | Implementada — pendiente aprobación final |
| **Implementación** | Completada según ajustes aprobados (PostgreSQL local, sin Docker) |

---

## Contexto

Antes de iniciar esta fase se deben haber revisado:

* `00_RULES.md`
* `01_MASTER_PROMPT.md`
* `ARCHITECTURE_DECISION_RECORD.md` (v1.2)
* `docs/Prueba_pharmaDash.pdf`

La Fase 0 quedó **cerrada** con arquitectura, auditoría, roadmap y decisiones D-01 a D-11 aprobadas.

---

## Objetivo

Establecer la **fundación técnica completa** del proyecto PharmaDash para que las fases posteriores (dominio, módulos E2E) puedan implementarse sobre una base estable, compilable, validable y alineada con la arquitectura hexagonal aprobada.

Esta fase **no entrega funcionalidad de negocio**. Solo infraestructura, estructura, tooling y validación del entorno.

---

## Alcance

### Incluido

* Estructura de monorepo (backend + frontend)
* Backend Node.js + TypeScript con esqueleto hexagonal
* Frontend Angular (última estable) con estructura por features
* PostgreSQL local (sin Docker)
* Prisma configurado (schema mínimo de validación o vacío según estrategia)
* Variables de entorno documentadas
* Migración inicial de validación
* Seed mínimo de infraestructura (solo si aplica para validar conexión)
* ESLint + Prettier en ambos proyectos
* TypeScript `strict: true`
* Scripts de desarrollo, build y validación
* Health check del backend
* Conexión FE → BE verificable (endpoint de prueba)
* README de setup local actualizado

### Excluido (prohibido en esta fase)

* Entidades de dominio de negocio (Fase 2)
* Casos de uso de negocio
* Endpoints funcionales (medicamentos, ventas, dashboard)
* Componentes de negocio (tablas, formularios, gráficos)
* Lógica RN-01 a RN-04
* Schema Prisma completo de negocio (solo base/setup)
* Chart.js (Fase 5)
* Tests de negocio

---

## Estructura de proyecto propuesta

```
cruud-p3/
├── docs/
│   └── Prueba_pharmaDash.pdf
├── 00_RULES.md
├── 01_MASTER_PROMPT.md
├── 03_PHASE_1.md
├── ARCHITECTURE_DECISION_RECORD.md
├── docker-compose.yml
├── .env.example
├── README.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .eslintrc.cjs / eslint.config.js
│   ├── .prettierrc
│   ├── prisma/
│   │   ├── schema.prisma        # solo datasource + generator (Fase 1)
│   │   └── migrations/
│   └── src/
│       ├── index.ts             # bootstrap HTTP
│       ├── shared/
│       │   ├── config/
│       │   └── errors/
│       ├── domain/              # vacío — estructura reservada (Fase 2)
│       ├── application/         # vacío — estructura reservada (Fase 2)
│       └── infrastructure/
│           ├── http/
│           │   ├── server.ts
│           │   ├── routes/
│           │   │   └── health.routes.ts
│           │   └── middlewares/
│           └── persistence/
│               └── prisma/
│                   └── client.ts
└── frontend/
    ├── angular.json
    ├── package.json
    ├── tsconfig.json
    ├── .eslintrc.json
    ├── .prettierrc
    └── src/
        ├── app/
        │   ├── core/
        │   ├── shared/
        │   ├── features/        # carpetas vacías reservadas
        │   │   ├── inventory/
        │   │   ├── sales/
        │   │   └── dashboard/
        │   ├── app.config.ts
        │   ├── app.routes.ts
        │   └── app.component.ts
        └── environments/
```

---

## Plan de implementación (orden obligatorio)

### Paso 1 — Infraestructura base

1. Configurar PostgreSQL local (crear base de datos `pharmadash`).
2. Crear `.env.example` con variables:
   * `DATABASE_URL`
   * `PORT` (backend: 3000)
   * `CORS_ORIGIN` (http://localhost:4200)
   * `NODE_ENV`
3. Documentar en README cómo configurar PostgreSQL local.

**Validación:** conexión exitosa a PostgreSQL local.

---

### Paso 2 — Backend foundation

1. Inicializar proyecto Node.js + TypeScript (`strict: true`).
2. Instalar dependencias mínimas:
   * `express` (o `fastify` — ver decisión F1-01)
   * `prisma`, `@prisma/client`
   * `dotenv`, `cors`
   * dev: `typescript`, `tsx`/`ts-node`, `eslint`, `prettier`
3. Crear esqueleto hexagonal (carpetas vacías `domain/`, `application/`).
4. Configurar `infrastructure/http/server.ts` con:
   * CORS
   * JSON parser
   * Error handler global (estructura, sin lógica de negocio)
   * `GET /api/health` → `{ status: "ok", timestamp }`
5. Configurar `infrastructure/persistence/prisma/client.ts`.
6. Configurar Prisma con `schema.prisma`:
   * `generator client`
   * `datasource db` (PostgreSQL)
   * Sin modelos de negocio aún **o** modelo `HealthCheck` temporal descartable — preferible **sin modelos** y migración vacía de validación.
7. Ejecutar `prisma migrate dev --name init` para validar pipeline.
8. Scripts `package.json`:
   * `dev`, `build`, `start`, `lint`, `format`, `prisma:migrate`, `prisma:generate`

**Validación:** `npm run build` sin errores; `GET /api/health` responde 200.

---

### Paso 3 — Frontend foundation

1. Crear proyecto Angular (última versión estable) con routing.
2. Habilitar **Angular Material** (tema base — usado en fases posteriores).
3. Habilitar **strict mode** (TypeScript + Angular strict templates).
4. Crear estructura `core/`, `shared/`, `features/{inventory,sales,dashboard}/` (vacías).
5. Configurar `environments/` con `apiUrl: http://localhost:3000/api`.
6. Crear servicio en `core` que consuma `GET /api/health` (solo para validar conexión).
7. Pantalla mínima de bootstrap (ej. landing "PharmaDash — Foundation OK") que muestre estado de conexión al backend.
8. ESLint + Prettier configurados.
9. Scripts: `start`, `build`, `lint`, `format`.

**Validación:** `ng build` sin errores; health check visible en UI.

---

### Paso 4 — Tooling transversal

1. ESLint + Prettier alineados en backend y frontend.
2. `.gitignore` actualizado (node_modules, dist, .env, .angular).
3. README con:
   * Prerrequisitos (Node, Docker)
   * Pasos de instalación
   * Cómo correr backend + frontend + DB
   * Cómo ejecutar lint y build
   * Referencia al ADR y documento de prueba

**Validación:** `lint` y `format` ejecutan sin errores en ambos proyectos.

---

### Paso 5 — Seed de infraestructura (mínimo)

1. Si no hay modelos de negocio, el seed solo valida conexión Prisma (script vacío o log de conexión).
2. **No** cargar medicamentos, categorías ni ventas (corresponde a Fase 3+).

**Validación:** `prisma db seed` ejecuta sin error.

---

### Paso 6 — Smoke test integral Foundation

Ejecutar en orden:

```bash
cd backend && npm install && npm run prisma:generate && npm run prisma:migrate && npm run dev
cd frontend && npm install && npm start
```

| # | Prueba | Resultado esperado |
|---|--------|-------------------|
| 1 | PostgreSQL local activo | Conexión OK |
| 2 | `npm run build` backend | Exit 0 |
| 3 | `npm run build` frontend | Exit 0 |
| 4 | `GET /api/health` | 200 + JSON |
| 5 | Frontend carga | Sin errores en consola |
| 6 | Health desde UI | Muestra conexión OK |
| 7 | `npm run lint` (ambos) | Exit 0 |
| 8 | TypeScript strict | Sin `any` innecesarios en código base |

---

## Decisiones de la fase (requieren aprobación)

| ID | Decisión | Propuesta | Alternativa |
|----|----------|-----------|-------------|
| F1-01 | Framework HTTP backend | **Express** | Fastify (más rápido, menos común en sustentaciones) |
| F1-02 | Ejecutor TS en dev | **tsx** | ts-node |
| F1-03 | Estructura repo | **Monorepo** en raíz (`backend/` + `frontend/`) | Dos repos separados |
| F1-04 | Prisma en Fase 1 | Schema solo con datasource; **sin modelos de negocio** | Modelo placeholder |
| F1-05 | Angular standalone | **Sí** (estándar Angular moderno) | NgModules |
| F1-06 | Puerto backend | **3000** | Otro |
| F1-07 | Puerto frontend | **4200** | Otro |
| F1-08 | Material theme | **Indigo-Pink** (default) | Tema custom en Fase 6 |

---

## Alineación con decisiones congeladas (D-01 a D-11)

| Decisión | Cómo se prepara en Foundation |
|----------|--------------------------------|
| D-01 PostgreSQL + Prisma | Docker + Prisma configurado |
| D-06 Catálogo categorías | Carpeta `domain/` reservada; sin implementar |
| D-10 Estados en dominio | Carpeta `domain/services/` reservada |
| D-11 Use cases independientes | Carpeta `application/use-cases/` reservada |
| D-08 Chart.js | No se instala en Fase 1 |

---

## Entregables obligatorios (al completar implementación)

1. Resumen de implementación.
2. Archivos creados.
3. Archivos modificados.
4. Riesgos identificados.
5. Smoke Test (tabla del Paso 6 con evidencia).
6. Checklist.
7. Evidencias arquitectónicas (estructura de carpetas hexagonal + features).
8. Preguntas probables de sustentación basadas en el código implementado.

---

## Definition of Done — Fase 1 Foundation

La fase estará terminada únicamente cuando:

- [ ] Backend compila en TypeScript strict sin errores.
- [ ] Frontend compila en Angular strict sin errores.
- [ ] PostgreSQL corre en Docker y Prisma conecta.
- [ ] Pipeline de migraciones Prisma funciona.
- [ ] Seed ejecuta sin error.
- [ ] ESLint y Prettier configurados y pasan.
- [ ] `GET /api/health` operativo.
- [ ] Frontend verifica conexión con backend.
- [ ] Estructura hexagonal creada (carpetas, sin lógica de negocio).
- [ ] Estructura Angular por features creada (carpetas reservadas).
- [ ] README actualizado con instrucciones locales.
- [ ] **Sin** endpoints de negocio.
- [ ] **Sin** entidades de dominio implementadas.
- [ ] **Sin** violar decisiones D-01 a D-11.

---

## Riesgos de la fase

| ID | Riesgo | Mitigación |
|----|--------|------------|
| F1-R01 | Versiones incompatibles Node/Angular/Prisma | Fijar versiones en `package.json`; documentar en README |
| F1-R02 | Docker no disponible en máquina del evaluador | Documentar alternativa PostgreSQL local |
| F1-R03 | Adelantar modelos Prisma de negocio | Prohibido explícitamente en esta fase |
| F1-R04 | Mezclar lógica en health check | Health check sin reglas de negocio |
| F1-R05 | CORS mal configurado | Validar desde frontend en smoke test |

---

## Estimación de secuencia post-Foundation

```
Fase 1 Foundation (este documento)
        ↓
Fase 2 — Modelo de dominio
        ↓
Fase 3 — Módulo Inventario E2E
        ↓
Fase 4 — Módulo Ventas E2E
        ↓
Fase 5 — Dashboard E2E
        ↓
Fase 6 — UX/UI
        ↓
Fase 7 — Testing, docs, sustentación
```

---

## Restricciones

Está prohibido en esta fase:

* Implementar CRUD de medicamentos.
* Implementar ventas o dashboard.
* Crear `schema.prisma` con modelos de negocio completos.
* Modificar decisiones D-01 a D-11.
* Adelantar Fase 2 o superiores.
* Introducir librerías no justificadas.

---

## Criterio de entrada

- Fase 0 cerrada.
- ADR v1.2 aprobado.
- Este documento (`03_PHASE_1.md`) aprobado explícitamente.

## Criterio de salida

- Todos los ítems del Definition of Done cumplidos.
- Smoke test documentado.
- Aprobación explícita del desarrollador para iniciar Fase 2.

---

Al finalizar la implementación de esta fase:

**Detente. No continúes con Fase 2. Espera aprobación explícita.**

---

*Documento de planificación — Fase 1 Foundation. Sin implementación hasta aprobación de este plan.*
