import type { NextFunction, Request, Response } from 'express';
import type { LoginInput, RegisterInput } from '@stms/shared';
import { AuthService } from '../services/auth.service.js';

const authService = new AuthService();

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await authService.login(req.body as LoginInput);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await authService.register(req.body as RegisterInput);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await authService.getMe(req.user.id);
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
}
