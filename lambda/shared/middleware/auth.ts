import * as jwt from 'jsonwebtoken';
import { JWTPayload, UserRole } from '../models/types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRATION = '24h';

/**
 * JWT Authentication Utilities
 * Follows Single Responsibility Principle
 */
export class AuthService {
  /**
   * Generate JWT token for user
   */
  static generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRATION
    });
  }

  /**
   * Verify and decode JWT token
   */
  static verifyToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, JWT_SECRET) as JWTPayload;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Extract token from Authorization header
   */
  static extractTokenFromHeader(authHeader: string | undefined): string {
    if (!authHeader) {
      throw new Error('No authorization header provided');
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw new Error('Invalid authorization header format');
    }

    return parts[1];
  }

  /**
   * Middleware to authenticate Lambda requests
   */
  static authenticate(event: any): JWTPayload {
    const token = this.extractTokenFromHeader(event.headers?.Authorization || event.headers?.authorization);
    return this.verifyToken(token);
  }

  /**
   * Check if user has required role
   */
  static hasRole(user: JWTPayload, requiredRole: UserRole): boolean {
    const roleHierarchy: Record<UserRole, number> = {
      [UserRole.VIEWER]: 1,
      [UserRole.EDITOR]: 2,
      [UserRole.ADMIN]: 3
    };

    return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
  }

  /**
   * Require specific role (throws error if not authorized)
   */
  static requireRole(user: JWTPayload, requiredRole: UserRole): void {
    if (!this.hasRole(user, requiredRole)) {
      throw new Error(`Insufficient permissions. Required role: ${requiredRole}`);
    }
  }

  /**
   * Check if user is admin
   */
  static isAdmin(user: JWTPayload): boolean {
    return user.role === UserRole.ADMIN;
  }

  /**
   * Check if user can edit
   */
  static canEdit(user: JWTPayload): boolean {
    return this.hasRole(user, UserRole.EDITOR);
  }
}

/**
 * Password hashing utilities
 */
import * as bcrypt from 'bcryptjs';

export class PasswordService {
  private static readonly SALT_ROUNDS = 10;

  /**
   * Hash a password
   */
  static async hash(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  /**
   * Compare password with hash
   */
  static async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Validate password strength
   */
  static validatePassword(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
