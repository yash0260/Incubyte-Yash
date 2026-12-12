import type { CreateUser, User } from '../domain/user.js';

export interface UserRepository {
  create(user: CreateUser): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
}
