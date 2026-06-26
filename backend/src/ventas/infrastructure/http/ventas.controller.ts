import { Request, Response } from 'express';

import { DomainError } from '../../../domain/errors/domain.error';
import { mapDomainErrorToHttpStatus } from '../../../shared/infrastructure/http/domain-error.mapper';
import { ProcessVentaUseCase } from '../../application/use-cases/process-venta.use-case';
import { validateProcessVentaBody } from './validators/venta.validators';

export class VentasController {
  constructor(private readonly processVenta: ProcessVentaUseCase) {}

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const dto = validateProcessVentaBody(req.body);
      const result = await this.processVenta.execute(dto);
      res.status(201).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  };

  private handleError(res: Response, error: unknown): void {
    if (error instanceof DomainError) {
      res.status(mapDomainErrorToHttpStatus(error)).json({
        message: error.message,
        code: error.code,
      });
      return;
    }

    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(500).json({ message: 'Error interno del servidor.' });
  }
}
