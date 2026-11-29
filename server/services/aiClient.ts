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
  fetchImpl?: typeof fetch;
}

export function createGeminiClient(options: GeminiClientOptions = {}): AiClient {
  const apiKey = options.apiKey ?? process.env.GENAI_API_KEY ?? '';
  const model = options.model ?? process.env.GENAI_MODEL ?? 'gemini-2.0-flash';
  const timeoutMs = options.timeoutMs ?? 15_000;
  const fetchImpl = options.fetchImpl ?? fetch;

  return {
    async generateJson({ systemPrompt, userPrompt }: GenerateJsonParams): Promise<unknown> {
      if (!apiKey.trim()) {
        throw new AiClientError('GenAI service is not configured.');
      }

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
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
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
        clearTimeout(timer);
      }
    },
  };
}
