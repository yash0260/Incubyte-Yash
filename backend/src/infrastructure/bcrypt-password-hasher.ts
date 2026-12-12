import bcrypt from 'bcrypt';

import type { PasswordHasher } from '../services/auth-service.js';

export class BcryptPasswordHasher implements PasswordHasher {
  public async compare(password: string, passwordHash: string): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
  }

  public async hash(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }
}
