import { describe, expect, it, vi } from 'vitest';
import { AiClientError, createGeminiClient } from '../../server/services/aiClient.js';

describe('aiClient (Gemini REST boundary)', () => {
  it('sends API key in header only and parses structured JSON output', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify({ ok: true }) }],
              },
            },
          ],
        }),
        { status: 200 },
      ),
    );

    const client = createGeminiClient({
      apiKey: 'AIza_TEST_KEY_123',
      model: 'gemini-2.0-flash',
      fetchImpl: fetchMock,
    });

    const result = await client.generateJson({
      systemPrompt: 'system',
      userPrompt: 'user',
    });

    expect(result).toEqual({ ok: true });
    const firstCall = fetchMock.mock.calls[0];
    if (!firstCall) throw new Error('Expected fetchMock call');
    const [url, init] = firstCall;
    expect(String(url)).not.toContain('AIza_TEST_KEY_123');
    expect((init?.headers as Record<string, string>)['x-goog-api-key']).toBe(
      'AIza_TEST_KEY_123',
    );
  });

  it('throws safe AiClientError when key is missing without leaking secrets', async () => {
    const client = createGeminiClient({ apiKey: '' });
    await expect(
      client.generateJson({ systemPrompt: 's', userPrompt: 'u' }),
    ).rejects.toThrow(AiClientError);
  });
});
