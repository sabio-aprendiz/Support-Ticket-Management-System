import { z } from 'zod';
import { Role } from '../enums/role.js';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum([Role.CUSTOMER, Role.AGENT]),
});

export const createAgentSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const removeAgentSchema = z.object({
  reassignStrategy: z.enum(['unassign', 'distribute']).default('distribute'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateAgentInput = z.infer<typeof createAgentSchema>;
export type RemoveAgentInput = z.infer<typeof removeAgentSchema>;
