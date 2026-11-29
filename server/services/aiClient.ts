export interface GenerateJsonParams {
  systemPrompt: string;
  userPrompt: string;
}

export interface AiClient {
  generateJson(params: GenerateJsonParams): Promise<unknown>;
}

export class AiClientError extends Error {
  constructor(message = 'GenAI service unavailable.') {
    super(message);
    this.name = 'AiClientError';
  }
}

export interface GeminiClientOptions {
  apiKey?: string;
  model?: string;
  timeoutMs?: number;
  maxPromptChars?: number;
  maxConcurrent?: number;
  llmProvider?: 'gemini' | 'mock';
  fetchImpl?: typeof fetch;
}

export function createGeminiClient(options: GeminiClientOptions = {}): AiClient {
  const apiKey = options.apiKey ?? process.env.GENAI_API_KEY ?? '';
  const model = options.model ?? process.env.GENAI_MODEL ?? 'gemini-2.0-flash';
  const timeoutMs = options.timeoutMs ?? 15_000;
  const maxPromptChars = options.maxPromptChars ?? 6000;
  const maxConcurrent = options.maxConcurrent ?? 3;
  const llmProvider =
    options.llmProvider ?? (process.env.LLM_PROVIDER === 'mock' ? 'mock' : 'gemini');
  const fetchImpl = options.fetchImpl ?? fetch;

  let activeCalls = 0;

  return {
    async generateJson({
      systemPrompt,
      userPrompt,
    }: GenerateJsonParams): Promise<unknown> {
      if (llmProvider === 'mock' || !apiKey.trim()) {
        throw new AiClientError('GenAI running in deterministic mode.');
      }
      if (activeCalls >= maxConcurrent) {
        throw new AiClientError('GenAI concurrency limit reached.');
      }

      activeCalls += 1;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const res = await fetchImpl(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt.slice(0, maxPromptChars) }],
            },
            contents: [
              { role: 'user', parts: [{ text: userPrompt.slice(0, maxPromptChars) }] },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new AiClientError('GenAI request failed.');
        }

        const payload = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) {
          throw new AiClientError('GenAI returned an empty response.');
        }

        return JSON.parse(rawText) as unknown;
      } catch (err) {
        if (err instanceof AiClientError) throw err;
        throw new AiClientError('GenAI response could not be processed.');
      } finally {
        activeCalls = Math.max(0, activeCalls - 1);
        clearTimeout(timer);
      }
    },
  };
}
