import { DynamoDBRepository } from './DynamoDBRepository';
import { InventoryItemModel } from '../models/InventoryItem';

/**
 * Inventory Repository - Concrete implementation of Repository Pattern
 * Handles all Inventory data access operations
 * Follows Single Responsibility Principle
 */
export class InventoryRepository extends DynamoDBRepository<InventoryItemModel> {
  constructor() {
    super(process.env.TABLE_NAME || 'ICFLaHermosaInventory');
  }

  protected toDynamoDBItem(item: InventoryItemModel): any {
    return item.toDynamoDB();
  }

  protected fromDynamoDBItem(item: any): InventoryItemModel {
    return InventoryItemModel.fromDynamoDB(item);
  }

  /**
   * Find item by ID
   */
  async findById(itemId: string): Promise<InventoryItemModel | null> {
    const results = await this.queryGSI(
      'GSI1',
      `ITEM#${itemId}`
    );

    return results.length > 0 ? results[0] : null;
  }

  /**
   * Find all items in a specific area
   */
  async findByArea(areaId: string): Promise<InventoryItemModel[]> {
    return this.query(`AREA#${areaId}`, { begins_with: 'ITEM#' });
  }

  /**
   * Create a new inventory item
   */
  async create(item: InventoryItemModel): Promise<void> {
    await this.put(item);
  }

  /**
   * Update an inventory item
   */
  async updateItem(
    itemId: string,
    areaId: string,
    updates: Partial<Omit<InventoryItemModel, 'id' | 'createdBy' | 'createdAt'>>
  ): Promise<void> {
    const updateData: Record<string, any> = {
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await this.update(`AREA#${areaId}`, `ITEM#${itemId}`, updateData);
  }

  /**
   * Delete an inventory item
   */
  async deleteItem(itemId: string, areaId: string): Promise<void> {
    await this.delete(`AREA#${areaId}`, `ITEM#${itemId}`);
  }

  /**
   * List all inventory items
   */
  async listAll(): Promise<InventoryItemModel[]> {
    return this.scan('begins_with(SK, :prefix)', { ':prefix': 'ITEM#' });
  }

  /**
   * Search items by name (case-insensitive)
   */
  async searchByName(searchTerm: string): Promise<InventoryItemModel[]> {
    const allItems = await this.listAll();
    const lowerSearchTerm = searchTerm.toLowerCase();
    
    return allItems.filter(item => 
      item.name.toLowerCase().includes(lowerSearchTerm) ||
      (item.description && item.description.toLowerCase().includes(lowerSearchTerm))
    );
  }

  /**
   * Get items by condition
   */
  async findByCondition(condition: string): Promise<InventoryItemModel[]> {
    return this.scan('condition = :condition', { ':condition': condition });
  }

  /**
   * Get total value of all items
   */
  async getTotalValue(): Promise<number> {
    const items = await this.listAll();
    return items.reduce((total, item) => total + item.getTotalValue(), 0);
  }

  /**
   * Get total value by area
   */
  async getTotalValueByArea(areaId: string): Promise<number> {
    const items = await this.findByArea(areaId);
    return items.reduce((total, item) => total + item.getTotalValue(), 0);
  }

  /**
   * Get items count by area
   */
  async getCountByArea(areaId: string): Promise<number> {
    const items = await this.findByArea(areaId);
    return items.reduce((total, item) => total + item.quantity, 0);
  }
}
