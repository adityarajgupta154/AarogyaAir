import { Router } from 'express';
import { z } from 'zod';
import { SimulationInputContractSchema } from '../../src/contracts/api.js';
import { getCallerUid } from '../middleware/auth.js';
import { sendApiError } from '../middleware/errorHandler.js';
import { simulateScenario } from '../services/scenarioEngine.js';
import { defaultScenarioStore, type ScenarioRepository } from '../store/scenarioStore.js';

const SaveScenarioSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    input: SimulationInputContractSchema,
  })
  .strict();

export interface ScenariosRouterDeps {
  store?: ScenarioRepository;
}

export function createScenariosRouter(deps: ScenariosRouterDeps = {}): Router {
  const router = Router();
  const store = deps.store ?? defaultScenarioStore;

  router.post('/simulate', (req, res) => {
    const parsed = SimulationInputContractSchema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(
        res,
        400,
        'VALIDATION_ERROR',
        'Invalid scenario simulation parameters.',
      );
      return;
    }

    res.json({ result: simulateScenario(parsed.data) });
  });

  router.get('/', (req, res) => {
    res.json({ scenarios: store.listByOwner(getCallerUid(req)) });
  });

  router.post('/', (req, res) => {
    const parsed = SaveScenarioSchema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(
        res,
        400,
        'VALIDATION_ERROR',
        'Provide a scenario name and valid simulation parameters.',
      );
      return;
    }

    const saved = store.save({
      ownerUid: getCallerUid(req),
      name: parsed.data.name,
      input: parsed.data.input,
      result: simulateScenario(parsed.data.input),
    });
    res.status(201).json({ scenario: saved });
  });

  router.delete('/:id', (req, res) => {
    const existing = store.findById(req.params.id);
    if (!existing || existing.ownerUid !== getCallerUid(req)) {
      sendApiError(res, 404, 'NOT_FOUND', 'Saved scenario not found.');
      return;
    }
    store.delete(req.params.id);
    res.json({ deleted: true });
  });

  return router;
}
