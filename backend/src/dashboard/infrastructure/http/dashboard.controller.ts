import { Request, Response } from 'express';

import { GetDashboardKpisUseCase } from '../../application/use-cases/get-dashboard-kpis.use-case';
import { GetTopMedicamentosVendidosUseCase } from '../../application/use-cases/get-top-medicamentos-vendidos.use-case';
import { validateTopMedicamentosQuery } from './validators/dashboard.validators';

export class DashboardController {
  constructor(
    private readonly getDashboardKpis: GetDashboardKpisUseCase,
    private readonly getTopMedicamentosVendidos: GetTopMedicamentosVendidosUseCase,
  ) {}

  getKpis = async (_req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.getDashboardKpis.execute();
      res.status(200).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  };

  getTopMedicamentos = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = validateTopMedicamentosQuery(req.query as Record<string, unknown>);
      const result = await this.getTopMedicamentosVendidos.execute(limit);
      res.status(200).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  };

  private handleError(res: Response, error: unknown): void {
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(500).json({ message: 'Error interno del servidor.' });
  }
}
