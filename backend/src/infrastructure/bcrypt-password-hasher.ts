import bcrypt from 'bcrypt';

import type { PasswordHasher } from '../services/auth-service.js';

export class BcryptPasswordHasher implements PasswordHasher {
  public async hash(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }
}
