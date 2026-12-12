import type { CreateUser, PublicUser, User, UserRole } from '../domain/user.js';
import { ConflictError, UnauthorizedError } from '../errors/application-errors.js';
import type { UserRepository } from '../repositories/user-repository.js';

export interface PasswordHasher {
  compare(password: string, passwordHash: string): Promise<boolean>;
  hash(password: string): Promise<string>;
}

export interface TokenIssuer {
  issue(user: Pick<User, 'id' | 'role'>): string;
}

export interface RegistrationInput {
  email: string;
  name: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthenticationResult {
  token: string;
  user: PublicUser;
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export class AuthService {
  public constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenIssuer: TokenIssuer,
  ) {}

  public async register(input: RegistrationInput): Promise<AuthenticationResult> {
    const email = input.email.trim().toLowerCase();
    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser !== null) {
      throw new ConflictError('An account with this email already exists.');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const newUser: CreateUser = {
      name: input.name.trim(),
      email,
      passwordHash,
      role: 'USER' satisfies UserRole,
    };
    const user = await this.userRepository.create(newUser);

    return {
      token: this.tokenIssuer.issue(user),
      user: toPublicUser(user),
    };
  }

  public async login(input: LoginInput): Promise<AuthenticationResult> {
    const email = input.email.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(email);

    if (user === null || !(await this.passwordHasher.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    return {
      token: this.tokenIssuer.issue(user),
      user: toPublicUser(user),
    };
  }
}
