import { AIInsightContext, AIProvider } from '../../application/ports/ai-provider.port';

const DEFAULT_MODEL = 'deepseek/deepseek-chat-v3-0324';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

const SYSTEM_PROMPT = `Eres un analista farmacéutico senior. Analiza datos operativos reales de una farmacia.
Responde únicamente en español con estas secciones numeradas:
1. Resumen ejecutivo.
2. Riesgos detectados.
3. Recomendaciones.
4. Oportunidades de mejora.
Sé corto, claro y profesional. Máximo 250 palabras. No inventes datos que no estén en el contexto.`;

export class OpenRouterAIProvider implements AIProvider {
  readonly name = 'openrouter';

  constructor(
    private readonly apiKey: string,
    private readonly model: string = DEFAULT_MODEL,
  ) {}

  async generateInsight(context: AIInsightContext): Promise<string> {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:4200',
        'X-Title': 'PharmaDash',
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Contexto operativo actual (JSON):\n${JSON.stringify(context, null, 2)}`,
          },
        ],
        max_tokens: 600,
        temperature: 0.4,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`OpenRouter respondió ${response.status}: ${detail}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = payload.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new Error('OpenRouter no devolvió contenido de análisis.');
    }

    return content;
  }
}

export { DEFAULT_MODEL as OPENROUTER_DEFAULT_MODEL };
