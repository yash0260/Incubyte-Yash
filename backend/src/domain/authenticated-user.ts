import type { UserRole } from './user.js';

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}
