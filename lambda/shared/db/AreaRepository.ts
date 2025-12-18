import { DynamoDBRepository } from './DynamoDBRepository';
import { AreaModel } from '../models/Area';

/**
 * Area Repository - Concrete implementation of Repository Pattern
 * Handles all Area data access operations
 * Follows Single Responsibility Principle
 */
export class AreaRepository extends DynamoDBRepository<AreaModel> {
  constructor() {
    super(process.env.TABLE_NAME || 'ICFLaHermosaInventory');
  }

  protected toDynamoDBItem(area: AreaModel): any {
    return area.toDynamoDB();
  }

  protected fromDynamoDBItem(item: any): AreaModel {
    return AreaModel.fromDynamoDB(item);
  }

  /**
   * Find area by ID
   */
  async findById(areaId: string): Promise<AreaModel | null> {
    return this.get(`AREA#${areaId}`, 'METADATA');
  }

  /**
   * Find area by name
   */
  async findByName(name: string): Promise<AreaModel | null> {
    const results = await this.queryGSI(
      'GSI1',
      'AREAS',
      { equals: `AREA#${name}` }
    );

    return results.length > 0 ? results[0] : null;
  }

  /**
   * Create a new area
   */
  async create(area: AreaModel): Promise<void> {
    await this.put(area);
  }

  /**
   * Update an area
   */
  async updateArea(
    areaId: string,
    updates: Partial<Omit<AreaModel, 'id' | 'isCustom' | 'createdAt'>>
  ): Promise<void> {
    const updateData: Record<string, any> = {
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await this.update(`AREA#${areaId}`, 'METADATA', updateData);
  }

  /**
   * Delete an area (only custom areas)
   */
  async deleteArea(areaId: string): Promise<void> {
    await this.delete(`AREA#${areaId}`, 'METADATA');
  }

  /**
   * List all areas
   */
  async listAll(): Promise<AreaModel[]> {
    return this.scan('SK = :sk', { ':sk': 'METADATA' });
  }

  /**
   * List only custom areas
   */
  async listCustomAreas(): Promise<AreaModel[]> {
    return this.scan('SK = :sk AND isCustom = :isCustom', {
      ':sk': 'METADATA',
      ':isCustom': true
    });
  }

  /**
   * List only default areas
   */
  async listDefaultAreas(): Promise<AreaModel[]> {
    return this.scan('SK = :sk AND isCustom = :isCustom', {
      ':sk': 'METADATA',
      ':isCustom': false
    });
  }

  /**
   * Check if area name exists
   */
  async nameExists(name: string): Promise<boolean> {
    const area = await this.findByName(name);
    return area !== null;
  }
}
