/**
 * Area Model - Represents a church area/room entity
 * Follows Single Responsibility Principle
 */
export class AreaModel {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string | undefined,
    public readonly isCustom: boolean,
    public readonly createdAt: string,
    public readonly updatedAt: string
  ) {}

  /**
   * Factory method to create an Area from DynamoDB item
   */
  static fromDynamoDB(item: any): AreaModel {
    return new AreaModel(
      item.id,
      item.name,
      item.description,
      item.isCustom,
      item.createdAt,
      item.updatedAt
    );
  }

  /**
   * Convert Area to DynamoDB item format
   */
  toDynamoDB(): any {
    return {
      PK: `AREA#${this.id}`,
      SK: 'METADATA',
      id: this.id,
      name: this.name,
      description: this.description,
      isCustom: this.isCustom,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      GSI1PK: 'AREAS',
      GSI1SK: `AREA#${this.name}`
    };
  }

  /**
   * Check if area can be deleted (only custom areas)
   */
  canBeDeleted(): boolean {
    return this.isCustom;
  }

  /**
   * Validate area data
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.name || this.name.trim().length === 0) {
      errors.push('Name is required');
    }

    if (this.name && this.name.length > 100) {
      errors.push('Name must be less than 100 characters');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
