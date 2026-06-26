import { Request, Response } from 'express';

import { DomainError } from '../../../domain/errors/domain.error';
import { mapDomainErrorToHttpStatus } from '../../../shared/infrastructure/http/domain-error.mapper';
import { CreateMedicamentoUseCase } from '../../application/use-cases/create-medicamento.use-case';
import { UpdateMedicamentoUseCase } from '../../application/use-cases/update-medicamento.use-case';
import { DeleteMedicamentoUseCase } from '../../application/use-cases/delete-medicamento.use-case';
import { GetMedicamentoByIdUseCase } from '../../application/use-cases/get-medicamento-by-id.use-case';
import { ListMedicamentosUseCase } from '../../application/use-cases/list-medicamentos.use-case';
import { ListCategoriasUseCase } from '../../application/use-cases/list-categorias.use-case';
import {
  validateCreateMedicamentoBody,
} from './validators/medicamento.validators';
import {
  validateListMedicamentosQuery,
  validateUpdateMedicamentoBody,
} from './validators/medicamento-query.validators';

export class MedicamentosController {
  constructor(
    private readonly createMedicamento: CreateMedicamentoUseCase,
    private readonly updateMedicamento: UpdateMedicamentoUseCase,
    private readonly deleteMedicamento: DeleteMedicamentoUseCase,
    private readonly getMedicamentoById: GetMedicamentoByIdUseCase,
    private readonly listMedicamentos: ListMedicamentosUseCase,
    private readonly listCategorias: ListCategoriasUseCase,
  ) {}

  list = async (req: Request, res: Response): Promise<void> => {
    try {
      const query = validateListMedicamentosQuery(req.query as Record<string, unknown>);
      const result = await this.listMedicamentos.execute(query);
      res.status(200).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.getMedicamentoById.execute(String(req.params.id));
      res.status(200).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  };

  create = async (req: Request, res: Response): Promise<void> => {
    try {
      const dto = validateCreateMedicamentoBody(req.body);
      const result = await this.createMedicamento.execute(dto);
      res.status(201).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  };

  update = async (req: Request, res: Response): Promise<void> => {
    try {
      const dto = validateUpdateMedicamentoBody(req.body);
      const result = await this.updateMedicamento.execute(String(req.params.id), dto);
      res.status(200).json(result);
    } catch (error) {
      this.handleError(res, error);
    }
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    try {
      await this.deleteMedicamento.execute(String(req.params.id));
      res.status(204).send();
    } catch (error) {
      this.handleError(res, error);
    }
  };

  listCategoriasHandler = async (_req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.listCategorias.execute();
      res.status(200).json(result);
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
