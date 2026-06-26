import { Request, Response } from 'express';

import { AIInsightUseCase } from '../../application/use-cases/ai-insight.use-case';

export class AIController {
  constructor(private readonly aiInsightUseCase: AIInsightUseCase) {}

  getInsights = async (_req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.aiInsightUseCase.execute();
      res.status(200).json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error interno del servidor.';
      res.status(500).json({ message });
    }
  };
}
