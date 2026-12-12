export const userRoles = ['USER', 'ADMIN'] as const;

export type UserRole = (typeof userRoles)[number];

export interface User {
  createdAt: Date;
  email: string;
  id: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  updatedAt: Date;
}

export interface PublicUser {
  email: string;
  id: string;
  name: string;
  role: UserRole;
}

export interface CreateUser {
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
}
