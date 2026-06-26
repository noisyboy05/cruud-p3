-- PharmaDash Ventas module

CREATE TABLE "ventas" (
    "id" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "ventas_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "venta_lineas" (
    "id" TEXT NOT NULL,
    "venta_id" TEXT NOT NULL,
    "medicamento_id" TEXT NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "precio_unitario" DECIMAL(10,2) NOT NULL,
    "subtotal" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "venta_lineas_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ventas_fecha_idx" ON "ventas"("fecha");
CREATE INDEX "venta_lineas_medicamento_id_idx" ON "venta_lineas"("medicamento_id");
CREATE INDEX "venta_lineas_venta_id_idx" ON "venta_lineas"("venta_id");

ALTER TABLE "venta_lineas" ADD CONSTRAINT "venta_lineas_venta_id_fkey" FOREIGN KEY ("venta_id") REFERENCES "ventas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "venta_lineas" ADD CONSTRAINT "venta_lineas_medicamento_id_fkey" FOREIGN KEY ("medicamento_id") REFERENCES "medicamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
