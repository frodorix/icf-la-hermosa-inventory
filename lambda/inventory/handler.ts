import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { InventoryRepository } from '../shared/db/InventoryRepository';
import { InventoryItemModel } from '../shared/models/InventoryItem';
import { AuthService } from '../shared/middleware/auth';
import { UserRole } from '../shared/models/types';
import { v4 as uuidv4 } from 'uuid';

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
};

/**
 * List all inventory items or filter by area
 */
export const listItems = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' };
    }

    // Authenticate user
    const user = AuthService.authenticate(event);

    const repository = new InventoryRepository();
    const areaId = event.queryStringParameters?.areaId;

    let items: InventoryItemModel[];

    if (areaId) {
      items = await repository.findByArea(areaId);
    } else {
      items = await repository.listAll();
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        data: items,
        total: items.length
      })
    };

  } catch (error) {
    console.error('List items error:', error);
    return {
      statusCode: error instanceof Error && error.message.includes('token') ? 401 : 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      })
    };
  }
};

/**
 * Get a single inventory item by ID
 */
export const getItem = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' };
    }

    // Authenticate user
    const user = AuthService.authenticate(event);

    const itemId = event.pathParameters?.id;

    if (!itemId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Item ID is required'
        })
      };
    }

    const repository = new InventoryRepository();
    const item = await repository.findById(itemId);

    if (!item) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Item not found'
        })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        data: item
      })
    };

  } catch (error) {
    console.error('Get item error:', error);
    return {
      statusCode: error instanceof Error && error.message.includes('token') ? 401 : 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      })
    };
  }
};

/**
 * Create a new inventory item
 */
export const createItem = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' };
    }

    // Authenticate user and check permissions
    const user = AuthService.authenticate(event);
    AuthService.requireRole(user, UserRole.EDITOR);

    if (!event.body) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Request body is required'
        })
      };
    }

    const data = JSON.parse(event.body);
    const { areaId, name, description, quantity, condition, purchaseDate, value } = data;

    // Validate required fields
    if (!areaId || !name || quantity === undefined || !condition) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Missing required fields: areaId, name, quantity, condition'
        })
      };
    }

    // Create new item
    const now = new Date().toISOString();
    const item = new InventoryItemModel(
      uuidv4(),
      areaId,
      name,
      description,
      quantity,
      condition,
      purchaseDate,
      value,
      user.userId,
      now,
      now
    );

    // Validate item
    const validation = item.validate();
    if (!validation.valid) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Validation failed',
          errors: validation.errors
        })
      };
    }

    // Save to database
    const repository = new InventoryRepository();
    await repository.create(item);

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        success: true,
        data: item,
        message: 'Item created successfully'
      })
    };

  } catch (error) {
    console.error('Create item error:', error);
    return {
      statusCode: error instanceof Error && error.message.includes('token') ? 401 : 
                  error instanceof Error && error.message.includes('permissions') ? 403 : 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      })
    };
  }
};

/**
 * Update an existing inventory item
 */
export const updateItem = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' };
    }

    // Authenticate user and check permissions
    const user = AuthService.authenticate(event);
    AuthService.requireRole(user, UserRole.EDITOR);

    const itemId = event.pathParameters?.id;

    if (!itemId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Item ID is required'
        })
      };
    }

    if (!event.body) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Request body is required'
        })
      };
    }

    const repository = new InventoryRepository();
    
    // Check if item exists
    const existingItem = await repository.findById(itemId);
    if (!existingItem) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Item not found'
        })
      };
    }

    const updates = JSON.parse(event.body);
    updates.updatedAt = new Date().toISOString();

    // Update item
    await repository.updateItem(itemId, existingItem.areaId, updates);

    // Fetch updated item
    const updatedItem = await repository.findById(itemId);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        data: updatedItem,
        message: 'Item updated successfully'
      })
    };

  } catch (error) {
    console.error('Update item error:', error);
    return {
      statusCode: error instanceof Error && error.message.includes('token') ? 401 : 
                  error instanceof Error && error.message.includes('permissions') ? 403 : 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      })
    };
  }
};

/**
 * Delete an inventory item
 */
export const deleteItem = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' };
    }

    // Authenticate user and check permissions
    const user = AuthService.authenticate(event);
    AuthService.requireRole(user, UserRole.EDITOR);

    const itemId = event.pathParameters?.id;

    if (!itemId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Item ID is required'
        })
      };
    }

    const repository = new InventoryRepository();
    
    // Check if item exists
    const existingItem = await repository.findById(itemId);
    if (!existingItem) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Item not found'
        })
      };
    }

    // Delete item
    await repository.deleteItem(itemId, existingItem.areaId);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Item deleted successfully'
      })
    };

  } catch (error) {
    console.error('Delete item error:', error);
    return {
      statusCode: error instanceof Error && error.message.includes('token') ? 401 : 
                  error instanceof Error && error.message.includes('permissions') ? 403 : 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      })
    };
  }
};
