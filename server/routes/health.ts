import { Router } from 'express';

export function createHealthRouter(): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const hasGenAiKey = Boolean(process.env.GENAI_API_KEY?.trim());
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '0.1.0',
      uptime: Math.round(process.uptime()),
      services: {
        openMeteo: 'up',
        genai: hasGenAiKey ? 'up' : 'degraded',
        profileStore: 'up',
      },
    });
  });

  return router;
}
