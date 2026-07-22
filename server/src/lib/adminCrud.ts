import { Router } from 'express';
import type { ZodObject, ZodRawShape } from 'zod';
import { requireAdminAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';
import { HttpError } from '../middleware/errorHandler';

interface CrudDelegate {
  findMany: (args?: unknown) => Promise<unknown[]>;
  findUnique: (args: unknown) => Promise<unknown | null>;
  create: (args: unknown) => Promise<unknown>;
  update: (args: unknown) => Promise<unknown>;
  delete: (args: unknown) => Promise<unknown>;
}

export function createAdminCrudRouter<T extends ZodRawShape>(
  delegate: CrudDelegate,
  schema: ZodObject<T>,
  options?: { orderBy?: Record<string, 'asc' | 'desc'> }
) {
  const router = Router();
  router.use(requireAdminAuth);

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      const items = await delegate.findMany(options?.orderBy ? { orderBy: options.orderBy } : undefined);
      res.json({ items });
    })
  );

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const item = await delegate.findUnique({ where: { id: req.params.id } });
      if (!item) throw new HttpError(404, 'Not found.');
      res.json({ item });
    })
  );

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const data = schema.parse(req.body);
      const item = await delegate.create({ data });
      res.status(201).json({ item });
    })
  );

  router.put(
    '/:id',
    asyncHandler(async (req, res) => {
      const data = schema.partial().parse(req.body);
      const item = await delegate.update({ where: { id: req.params.id }, data });
      res.json({ item });
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      await delegate.delete({ where: { id: req.params.id } });
      res.status(204).send();
    })
  );

  return router;
}
