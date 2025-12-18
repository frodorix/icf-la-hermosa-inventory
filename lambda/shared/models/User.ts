import { UserRole } from './types';

/**
 * User Model - Represents a user entity
 * Follows Single Responsibility Principle
 */
export class UserModel {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly name: string,
    public readonly role: UserRole,
    public readonly createdAt: string,
    public readonly updatedAt: string
  ) {}

  /**
   * Factory method to create a User from DynamoDB item
   */
  static fromDynamoDB(item: any): UserModel {
    return new UserModel(
      item.id,
      item.email,
      item.passwordHash,
      item.name,
      item.role,
      item.createdAt,
      item.updatedAt
    );
  }

  /**
   * Convert User to DynamoDB item format
   */
  toDynamoDB(): any {
    return {
      PK: `USER#${this.id}`,
      SK: 'PROFILE',
      id: this.id,
      email: this.email,
      passwordHash: this.passwordHash,
      name: this.name,
      role: this.role,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      GSI1PK: `EMAIL#${this.email}`,
      GSI1SK: 'USER'
    };
  }

  /**
   * Convert to public-safe format (without password)
   */
  toPublic(): Omit<UserModel, 'passwordHash'> {
    const { passwordHash, ...publicUser } = this;
    return publicUser;
  }

  /**
   * Check if user has admin privileges
   */
  isAdmin(): boolean {
    return this.role === UserRole.ADMIN;
  }

  /**
   * Check if user can edit inventory
   */
  canEdit(): boolean {
    return this.role === UserRole.ADMIN || this.role === UserRole.EDITOR;
  }

  /**
   * Check if user can only view
   */
  isViewer(): boolean {
    return this.role === UserRole.VIEWER;
  }
}
