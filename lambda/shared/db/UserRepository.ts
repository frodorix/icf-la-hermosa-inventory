import { DynamoDBRepository } from './DynamoDBRepository';
import { UserModel } from '../models/User';

/**
 * User Repository - Concrete implementation of Repository Pattern
 * Handles all User data access operations
 * Follows Single Responsibility Principle
 */
export class UserRepository extends DynamoDBRepository<UserModel> {
  constructor() {
    super(process.env.TABLE_NAME || 'ICFLaHermosaInventory');
  }

  protected toDynamoDBItem(user: UserModel): any {
    return user.toDynamoDB();
  }

  protected fromDynamoDBItem(item: any): UserModel {
    return UserModel.fromDynamoDB(item);
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<UserModel | null> {
    const results = await this.queryGSI(
      'GSI1',
      `EMAIL#${email}`,
      { equals: 'USER' }
    );

    return results.length > 0 ? results[0] : null;
  }

  /**
   * Find user by ID
   */
  async findById(userId: string): Promise<UserModel | null> {
    return this.get(`USER#${userId}`, 'PROFILE');
  }

  /**
   * Create a new user
   */
  async create(user: UserModel): Promise<void> {
    await this.put(user);
  }

  /**
   * Update user information
   */
  async updateUser(
    userId: string,
    updates: Partial<Omit<UserModel, 'id' | 'email' | 'createdAt'>>
  ): Promise<void> {
    const updateData: Record<string, any> = {
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await this.update(`USER#${userId}`, 'PROFILE', updateData);
  }

  /**
   * Delete a user
   */
  async deleteUser(userId: string): Promise<void> {
    await this.delete(`USER#${userId}`, 'PROFILE');
  }

  /**
   * List all users
   */
  async listAll(): Promise<UserModel[]> {
    return this.scan('begins_with(PK, :prefix)', { ':prefix': 'USER#' });
  }

  /**
   * Check if email exists
   */
  async emailExists(email: string): Promise<boolean> {
    const user = await this.findByEmail(email);
    return user !== null;
  }
}
