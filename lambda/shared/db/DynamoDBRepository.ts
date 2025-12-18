import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  QueryCommand,
  UpdateCommand,
  DeleteCommand,
  ScanCommand
} from '@aws-sdk/lib-dynamodb';

/**
 * Abstract Repository Pattern for DynamoDB
 * Implements Dependency Inversion Principle - depends on abstractions
 * Follows Open/Closed Principle - open for extension, closed for modification
 */
export abstract class DynamoDBRepository<T> {
  protected readonly docClient: DynamoDBDocumentClient;
  protected readonly tableName: string;

  constructor(tableName: string) {
    const client = new DynamoDBClient({
      region: process.env.AWS_REGION || 'us-east-1'
    });
    
    this.docClient = DynamoDBDocumentClient.from(client);
    this.tableName = tableName;
  }

  /**
   * Abstract method to convert domain model to DynamoDB item
   * Must be implemented by concrete repositories
   */
  protected abstract toDynamoDBItem(entity: T): any;

  /**
   * Abstract method to convert DynamoDB item to domain model
   * Must be implemented by concrete repositories
   */
  protected abstract fromDynamoDBItem(item: any): T;

  /**
   * Put an item into DynamoDB
   */
  async put(entity: T): Promise<void> {
    const item = this.toDynamoDBItem(entity);
    
    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item
      })
    );
  }

  /**
   * Get an item by primary key
   */
  async get(pk: string, sk: string): Promise<T | null> {
    const result = await this.docClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { PK: pk, SK: sk }
      })
    );

    return result.Item ? this.fromDynamoDBItem(result.Item) : null;
  }

  /**
   * Query items by partition key
   */
  async query(
    pk: string,
    skCondition?: { begins_with?: string; equals?: string }
  ): Promise<T[]> {
    let keyConditionExpression = 'PK = :pk';
    const expressionAttributeValues: any = { ':pk': pk };

    if (skCondition?.begins_with) {
      keyConditionExpression += ' AND begins_with(SK, :sk)';
      expressionAttributeValues[':sk'] = skCondition.begins_with;
    } else if (skCondition?.equals) {
      keyConditionExpression += ' AND SK = :sk';
      expressionAttributeValues[':sk'] = skCondition.equals;
    }

    const result = await this.docClient.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: keyConditionExpression,
        ExpressionAttributeValues: expressionAttributeValues
      })
    );

    return (result.Items || []).map(item => this.fromDynamoDBItem(item));
  }

  /**
   * Query using GSI (Global Secondary Index)
   */
  async queryGSI(
    indexName: string,
    gsiPk: string,
    gsiSkCondition?: { begins_with?: string; equals?: string }
  ): Promise<T[]> {
    let keyConditionExpression = 'GSI1PK = :gsiPk';
    const expressionAttributeValues: any = { ':gsiPk': gsiPk };

    if (gsiSkCondition?.begins_with) {
      keyConditionExpression += ' AND begins_with(GSI1SK, :gsiSk)';
      expressionAttributeValues[':gsiSk'] = gsiSkCondition.begins_with;
    } else if (gsiSkCondition?.equals) {
      keyConditionExpression += ' AND GSI1SK = :gsiSk';
      expressionAttributeValues[':gsiSk'] = gsiSkCondition.equals;
    }

    const result = await this.docClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: indexName,
        KeyConditionExpression: keyConditionExpression,
        ExpressionAttributeValues: expressionAttributeValues
      })
    );

    return (result.Items || []).map(item => this.fromDynamoDBItem(item));
  }

  /**
   * Scan all items (use sparingly - expensive operation)
   */
  async scan(filterExpression?: string, expressionAttributeValues?: any): Promise<T[]> {
    const params: any = {
      TableName: this.tableName
    };

    if (filterExpression) {
      params.FilterExpression = filterExpression;
      params.ExpressionAttributeValues = expressionAttributeValues;
    }

    const result = await this.docClient.send(new ScanCommand(params));

    return (result.Items || []).map(item => this.fromDynamoDBItem(item));
  }

  /**
   * Delete an item
   */
  async delete(pk: string, sk: string): Promise<void> {
    await this.docClient.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { PK: pk, SK: sk }
      })
    );
  }

  /**
   * Update an item with specific attributes
   */
  async update(
    pk: string,
    sk: string,
    updates: Record<string, any>
  ): Promise<void> {
    const updateExpressions: string[] = [];
    const expressionAttributeNames: Record<string, string> = {};
    const expressionAttributeValues: Record<string, any> = {};

    Object.entries(updates).forEach(([key, value], index) => {
      const attrName = `#attr${index}`;
      const attrValue = `:val${index}`;
      
      updateExpressions.push(`${attrName} = ${attrValue}`);
      expressionAttributeNames[attrName] = key;
      expressionAttributeValues[attrValue] = value;
    });

    await this.docClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { PK: pk, SK: sk },
        UpdateExpression: `SET ${updateExpressions.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues
      })
    );
  }

  /**
   * Batch get items (up to 100 items)
   */
  async batchGet(keys: Array<{ pk: string; sk: string }>): Promise<T[]> {
    // Implementation would use BatchGetCommand
    // Simplified for brevity
    const results: T[] = [];
    
    for (const key of keys) {
      const item = await this.get(key.pk, key.sk);
      if (item) results.push(item);
    }
    
    return results;
  }
}
