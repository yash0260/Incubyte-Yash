import type { Model } from 'mongoose';

import type { CreateUser, User } from '../domain/user.js';
import { ConflictError } from '../errors/application-errors.js';
import type { UserDocument } from '../models/user.js';

import type { UserRepository } from './user-repository.js';

function toUser(document: UserDocument & { _id: { toString(): string } }): User {
  return {
    id: document._id.toString(),
    name: document.name,
    email: document.email,
    passwordHash: document.passwordHash,
    role: document.role,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

export class MongooseUserRepository implements UserRepository {
  public constructor(private readonly userModel: Model<UserDocument>) {}

  public async create(user: CreateUser): Promise<User> {
    try {
      const createdUser = await this.userModel.create(user);
      return toUser(createdUser);
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictError('An account with this email already exists.');
      }

      throw error;
    }
  }

  public async findByEmail(email: string): Promise<User | null> {
    const user = await this.userModel.findOne({ email }).exec();
    return user === null ? null : toUser(user);
  }
}
