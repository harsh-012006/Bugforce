import { Router } from 'express';

export function createHealthRouter(getRuntimeState) {
  const router = Router();

  router.get('/', (_request, response) => {
    response.json({
      ok: true,
      service: 'bugforge-api',
      timestamp: new Date().toISOString(),
      ...getRuntimeState?.(),
    });
  });

  return router;
}