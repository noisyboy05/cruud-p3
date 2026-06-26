import { AIInsightContext, AIProvider } from '../../application/ports/ai-provider.port';

export class MockAIProvider implements AIProvider {
  readonly name = 'mock';

  async generateInsight(context: AIInsightContext): Promise<string> {
    const top = context.topMedicamentos
      .slice(0, 3)
      .map((item) => `${item.nombre} (${item.cantidadVendida} u.)`)
      .join(', ');

    const criticos =
      context.inventarioResumen.itemsStockCritico
        .slice(0, 3)
        .map((item) => `${item.nombre} (${item.stock} u.)`)
        .join(', ') || 'ninguno';

    const vencen =
      context.inventarioResumen.itemsVencimientoProximo
        .slice(0, 3)
        .map((item) => `${item.nombre} (${item.diasRestantes} días)`)
        .join(', ') || 'ninguno';

    const categorias = context.categorias
      .map((item) => `${item.nombre}: ${item.medicamentos}`)
      .join('; ');

    return [
      '**1. Resumen ejecutivo**',
      `PharmaDash registra ${context.totalMedicamentos} medicamentos activos, ingresos del día por $${context.ingresosDelDia.toLocaleString('es-CO')} y ${context.inventarioResumen.stockTotal} unidades en inventario. Los más vendidos: ${top || 'sin ventas registradas'}.`,
      '',
      '**2. Riesgos detectados**',
      `${context.stockCritico} producto(s) con stock crítico (${criticos}). ${context.vencimientoProximo} próximo(s) a vencer (${vencen}).`,
      '',
      '**3. Recomendaciones**',
      'Priorizar reposición de ítems críticos, revisar caducidades en los próximos 30 días y monitorear rotación de los top vendidos.',
      '',
      '**4. Oportunidades de mejora**',
      `Balancear categorías (${categorias}) y reforzar surtido en líneas con mayor demanda histórica.`,
      '',
      '_Análisis generado en modo demo (sin OPENROUTER_API_KEY)._',
    ].join('\n');
  }
}
