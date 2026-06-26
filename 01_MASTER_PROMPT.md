# 01_MASTER_PROMPT.md

# PHARMADASH — MASTER PROMPT

## Contexto

A partir de este momento desarrollarás la prueba técnica **PharmaDash** siguiendo estrictamente las reglas definidas en `00_RULES.md`.

No debes asumir memoria del proyecto.

Antes de cada fase revisa:

* 00_RULES.md
* decisiones aprobadas
* fases anteriores
* documento oficial de la prueba

---

# Objetivo

Construir una solución Full Stack profesional que cumpla completamente los requisitos funcionales y no funcionales de la prueba.

El objetivo NO es únicamente aprobar la prueba.

El objetivo es entregar una solución que pueda defenderse técnicamente frente a arquitectos de software.

---

# Stack Tecnológico

Frontend

* Angular (última versión estable)
* TypeScript
* Angular Material (si aporta valor)
* RxJS / Signals según corresponda

Backend

* Node.js
* TypeScript
* Arquitectura Hexagonal

Persistencia

* PostgreSQL
* Prisma ORM

Testing

* Unit Tests
* Smoke Tests
* Validaciones manuales por fase

---

# Arquitectura

La arquitectura será definida durante la Fase 0.

Hasta ese momento está prohibido:

* crear entidades
* crear endpoints
* crear tablas
* crear componentes
* escribir lógica

Primero debe existir una arquitectura aprobada.

---

# Metodología

El desarrollo será incremental.

Cada fase deberá producir un incremento funcional y verificable.

No se desarrollará el sistema completo para probarlo al final.

Cada módulo deberá quedar operativo antes de iniciar el siguiente.

---

# Orden de desarrollo

Fase 0

Análisis completo del documento.

↓

Fase 1

Setup completo.

↓

Fase 2

Modelo de dominio.

↓

Fase 3

Primer módulo funcional completo (Backend + Frontend + Persistencia).

↓

Fase 4

Segundo módulo funcional completo.

↓

Fase 5

Dashboard y analítica.

↓

Fase 6

UX/UI y mejoras visuales.

↓

Fase 7

Testing, documentación y preparación para sustentación.

---

# Calidad esperada

Toda implementación deberá cumplir:

* SOLID
* DRY
* Clean Code
* Bajo acoplamiento
* Alta cohesión
* Tipado fuerte
* Arquitectura consistente

---

# Experiencia de Usuario

No desarrollar un CRUD básico.

La aplicación debe transmitir sensación de producto terminado.

Debe incluir cuando aplique:

* Skeleton Loading
* Empty States
* Confirm Dialogs
* Snackbars
* Badges
* Indicadores visuales
* Dashboard moderno
* Responsive
* Consistencia visual

---

# Estados del Negocio

Todos los estados del negocio deberán modelarse explícitamente.

No utilizar strings dispersos.

No duplicar lógica de estados.

Los estados deberán reflejarse automáticamente en:

* Backend
* Frontend
* Dashboard
* Alertas
* KPIs
* Filtros

---

# Persistencia

Antes de implementar Prisma deberán estar aprobados:

* Modelo de dominio
* Relaciones
* Cardinalidades
* Restricciones
* Reglas de negocio

No diseñar la base de datos por intuición.

---

# Setup obligatorio

No podrá iniciarse el desarrollo funcional hasta validar correctamente:

* Angular
* Backend
* PostgreSQL
* Prisma
* Variables de entorno
* Migraciones
* Seed
* Compilación
* ESLint
* Prettier
* Strict Mode

---

# Entregables por fase

Cada fase deberá entregar obligatoriamente:

1. Resumen de implementación.

2. Archivos creados.

3. Archivos modificados.

4. Riesgos identificados.

5. Smoke Test.

6. Checklist.

7. Evidencias arquitectónicas.

8. Preguntas probables de sustentación basadas únicamente en el código implementado.

---

# Restricciones

Está prohibido:

* adelantar fases
* romper arquitectura
* introducir deuda técnica innecesaria
* modificar decisiones aprobadas sin autorización
* implementar funcionalidades no solicitadas

---

# Criterio de éxito

El proyecto se considerará exitoso únicamente cuando:

* Cumpla completamente la prueba.
* Compile sin errores.
* Los módulos funcionen de extremo a extremo.
* La arquitectura permanezca intacta.
* El código pueda justificarse técnicamente durante una sustentación.

Al finalizar cada fase deberás detenerte y esperar aprobación explícita antes de continuar.
