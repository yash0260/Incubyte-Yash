import jwt from 'jsonwebtoken';

import type { User } from '../domain/user.js';
import type { TokenIssuer } from '../services/auth-service.js';

export class JwtTokenIssuer implements TokenIssuer {
  public constructor(private readonly secret: string) {}

  public issue(user: Pick<User, 'id' | 'role'>): string {
    return jwt.sign({ role: user.role }, this.secret, { expiresIn: '1h', subject: user.id });
  }
}
