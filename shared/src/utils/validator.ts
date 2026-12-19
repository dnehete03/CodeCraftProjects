// shared/src/utils/validator.ts
import type { ZodSchema } from 'zod';

/**
 * Generic validator utility using Zod schemas.
 * Returns the parsed data typed as T or throws a ZodError.
 */
export const validateData = <T>(schema: ZodSchema<T>, data: unknown): T => {
  return schema.parse(data);
};
