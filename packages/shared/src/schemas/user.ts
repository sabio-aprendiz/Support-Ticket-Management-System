import { z } from 'zod';
import { ROLES } from '../enums/role.js';

const commaSeparatedRoles = z
  .string()
  .transform((val) => val.split(',').map((s) => s.trim()))
  .pipe(z.array(z.enum(ROLES as unknown as [string, ...string[]])));

export const listUsersQuerySchema = z.object({
  role: commaSeparatedRoles.optional(),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
