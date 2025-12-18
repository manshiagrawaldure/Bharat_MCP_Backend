import { Role } from '../constants/roles';

declare global {
  namespace Express {
    interface AuthUser {
      id: string;
      email: string;
      role: Role;
    }
    interface AuthContext {
      jti: string;
      exp?: number;
      sub: string;
    }
    interface Request {
      user?: AuthUser;
      auth?: AuthContext;
    }
  }
}

export {};

