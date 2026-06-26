import { AIContextLoader } from '../../infrastructure/persistence/ai-context.loader';
import { AIProvider } from '../ports/ai-provider.port';

export interface AIInsightResult {
  analysis: string;
  provider: string;
}

export class AIInsightUseCase {
  constructor(
    private readonly contextLoader: AIContextLoader,
    private readonly aiProvider: AIProvider,
  ) {}

  async execute(): Promise<AIInsightResult> {
    const context = await this.contextLoader.load();
    const analysis = await this.aiProvider.generateInsight(context);

    return {
      analysis,
      provider: this.aiProvider.name,
    };
  }
}
