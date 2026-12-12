import { Schema, model } from 'mongoose';

import { userRoles, type UserRole } from '../domain/user.js';

export interface UserDocument {
  createdAt: Date;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: userRoles, required: true, default: 'USER' },
  },
  { timestamps: true },
);

export const UserModel = model<UserDocument>('User', userSchema);
