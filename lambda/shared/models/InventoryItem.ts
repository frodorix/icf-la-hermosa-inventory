import { ItemCondition } from './types';

/**
 * InventoryItem Model - Represents an inventory item entity
 * Follows Single Responsibility Principle and OOP best practices
 */
export class InventoryItemModel {
  constructor(
    public readonly id: string,
    public readonly areaId: string,
    public readonly name: string,
    public readonly description: string | undefined,
    public readonly quantity: number,
    public readonly condition: ItemCondition,
    public readonly purchaseDate: string | undefined,
    public readonly value: number | undefined,
    public readonly createdBy: string,
    public readonly createdAt: string,
    public readonly updatedAt: string
  ) {}

  /**
   * Factory method to create an InventoryItem from DynamoDB item
   */
  static fromDynamoDB(item: any): InventoryItemModel {
    return new InventoryItemModel(
      item.id,
      item.areaId,
      item.name,
      item.description,
      item.quantity,
      item.condition,
      item.purchaseDate,
      item.value,
      item.createdBy,
      item.createdAt,
      item.updatedAt
    );
  }

  /**
   * Convert InventoryItem to DynamoDB item format
   * Uses composite key pattern for efficient queries
   */
  toDynamoDB(): any {
    return {
      PK: `AREA#${this.areaId}`,
      SK: `ITEM#${this.id}`,
      GSI1PK: `ITEM#${this.id}`,
      GSI1SK: `AREA#${this.areaId}`,
      id: this.id,
      areaId: this.areaId,
      name: this.name,
      description: this.description,
      quantity: this.quantity,
      condition: this.condition,
      purchaseDate: this.purchaseDate,
      value: this.value,
      createdBy: this.createdBy,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  /**
   * Calculate total value based on quantity
   */
  getTotalValue(): number {
    return this.value ? this.value * this.quantity : 0;
  }

  /**
   * Check if item is in good condition
   */
  isInGoodCondition(): boolean {
    return this.condition === ItemCondition.EXCELLENT || 
           this.condition === ItemCondition.GOOD;
  }

  /**
   * Check if item needs attention
   */
  needsAttention(): boolean {
    return this.condition === ItemCondition.POOR || 
           this.condition === ItemCondition.DAMAGED;
  }

  /**
   * Validate item data
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.name || this.name.trim().length === 0) {
      errors.push('Name is required');
    }

    if (this.quantity < 0) {
      errors.push('Quantity cannot be negative');
    }

    if (this.value !== undefined && this.value < 0) {
      errors.push('Value cannot be negative');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
