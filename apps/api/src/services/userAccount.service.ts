import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import type { CreateAgentInput, RegisterInput } from '@stms/shared';
import { ConflictError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
} as const;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function createUserAccount(input: {
  name: string;
  email: string;
  password: string;
  role: Role;
}) {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    throw new ConflictError('Email is already registered');
  }

  const passwordHash = await hashPassword(input.password);

  return prisma.user.create({
    data: {
      name: input.name.trim(),
      email,
      passwordHash,
      role: input.role,
      isActive: true,
    },
    select: USER_SELECT,
  });
}

export async function createRegisteredUser(input: RegisterInput) {
  return createUserAccount({
    name: input.name,
    email: input.email,
    password: input.password,
    role: input.role as Role,
  });
}

export async function createAgentAccount(input: CreateAgentInput) {
  return createUserAccount({
    name: input.name,
    email: input.email,
    password: input.password,
    role: Role.AGENT,
  });
}
