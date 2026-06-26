import { Router } from 'express';

import { AIInsightUseCase } from '../../application/use-cases/ai-insight.use-case';
import { AIContextLoader } from '../persistence/ai-context.loader';
import { MockAIProvider } from '../providers/mock-ai.provider';
import { OPENROUTER_DEFAULT_MODEL, OpenRouterAIProvider } from '../providers/openrouter-ai.provider';
import { AIController } from './ai.controller';

function createAIProvider() {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  const hasApiKey = Boolean(apiKey);

  console.log('[pharmadash-ai] OPENROUTER_API_KEY exists:', hasApiKey);
  if (hasApiKey) {
    console.log('[pharmadash-ai] OPENROUTER_API_KEY length:', apiKey!.length);
  }

  if (!apiKey) {
    console.log('[pharmadash-ai] provider selected: mock');
    return new MockAIProvider();
  }

  const model = process.env.OPENROUTER_MODEL?.trim() || OPENROUTER_DEFAULT_MODEL;
  console.log('[pharmadash-ai] provider selected: openrouter');
  return new OpenRouterAIProvider(apiKey, model);
}

export function createAIRouter(): Router {
  const controller = new AIController(
    new AIInsightUseCase(new AIContextLoader(), createAIProvider()),
  );

  const router = Router();
  router.get('/insights', controller.getInsights);

  return router;
}
