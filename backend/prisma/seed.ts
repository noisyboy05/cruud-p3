import { randomUUID } from 'crypto';

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  await prisma.ventaLinea.deleteMany();
  await prisma.venta.deleteMany();
  await prisma.medicamento.deleteMany();
  await prisma.categoria.deleteMany();

  const categorias = await Promise.all([
    prisma.categoria.create({ data: { id: randomUUID(), nombre: 'Analgésicos', activa: true } }),
    prisma.categoria.create({ data: { id: randomUUID(), nombre: 'Antibióticos', activa: true } }),
    prisma.categoria.create({ data: { id: randomUUID(), nombre: 'Vitaminas', activa: true } }),
  ]);

  const hoy = new Date();

  await prisma.medicamento.createMany({
    data: [
      {
        id: randomUUID(),
        sku: 'SKU-001',
        nombre: 'Acetaminofén 500mg',
        categoriaId: categorias[0].id,
        stock: 25,
        precio: 8500,
        fechaCaducidad: new Date(hoy.getFullYear() + 1, hoy.getMonth(), hoy.getDate()),
      },
      {
        id: randomUUID(),
        sku: 'SKU-002',
        nombre: 'Amoxicilina 500mg',
        categoriaId: categorias[1].id,
        stock: 5,
        precio: 15000,
        fechaCaducidad: new Date(hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()),
      },
      {
        id: randomUUID(),
        sku: 'SKU-003',
        nombre: 'Vitamina C 1000mg',
        categoriaId: categorias[2].id,
        stock: 3,
        precio: 12000,
        fechaCaducidad: new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 20),
      },
      {
        id: randomUUID(),
        sku: 'SKU-004',
        nombre: 'Ibuprofeno 400mg',
        categoriaId: categorias[0].id,
        stock: 50,
        precio: 9500,
        fechaCaducidad: new Date(hoy.getFullYear() + 2, 0, 1),
      },
    ],
  });

  console.log('[seed] Categorías y medicamentos de ejemplo cargados.');
}

main()
  .catch((error: unknown) => {
    console.error('[seed] Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
