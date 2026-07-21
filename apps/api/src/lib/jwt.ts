import jwt from 'jsonwebtoken';
import { UnauthorizedError } from './errors.js';
import { config } from '../config/index.js';

interface TokenPayload {
  sub: string;
}

export function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, config.JWT_SECRET, { expiresIn: '24h' });
}

export function verifyToken(token: string): string {
  try {
    const payload = jwt.verify(token, config.JWT_SECRET) as TokenPayload;
    return payload.sub;
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}
