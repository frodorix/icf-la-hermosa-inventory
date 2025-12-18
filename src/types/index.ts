// User Types
export enum UserRole {
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
  VIEWER = 'VIEWER'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser extends User {
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role: UserRole;
}

// Area Types
export interface Area {
  id: string;
  name: string;
  description?: string;
  isCustom: boolean;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_AREAS: Omit<Area, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { name: 'Ministerio de Alabanza', description: 'Worship Ministry', isCustom: false },
  { name: 'Templo Principal', description: 'Main Temple', isCustom: false },
  { name: 'Sala 1 de Guardería', description: 'Nursery Room 1', isCustom: false },
  { name: 'Sala 2 de Guardería', description: 'Nursery Room 2', isCustom: false },
  { name: 'Sala 3 de Guardería', description: 'Nursery Room 3', isCustom: false },
  { name: 'Oficina 1', description: 'Office 1', isCustom: false },
  { name: 'Oficina 2', description: 'Office 2', isCustom: false },
  { name: 'Baño 1', description: 'Bathroom 1', isCustom: false },
  { name: 'Baño 2', description: 'Bathroom 2', isCustom: false },
  { name: 'Depósito 1', description: 'Storage 1', isCustom: false },
  { name: 'Habitación de Invitados 1', description: 'Guest Room 1', isCustom: false },
  { name: 'Habitación de Cuidante', description: 'Caretaker Room', isCustom: false },
  { name: 'Cocina', description: 'Kitchen', isCustom: false },
  { name: 'Patio', description: 'Courtyard', isCustom: false },
  { name: 'Snack 1', description: 'Snack Area 1', isCustom: false }
];

// Inventory Types
export enum ItemCondition {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  POOR = 'POOR',
  DAMAGED = 'DAMAGED'
}

export interface InventoryItem {
  id: string;
  areaId: string;
  areaName?: string;
  name: string;
  description?: string;
  quantity: number;
  condition: ItemCondition;
  purchaseDate?: string;
  value?: number;
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInventoryItem {
  areaId: string;
  name: string;
  description?: string;
  quantity: number;
  condition: ItemCondition;
  purchaseDate?: string;
  value?: number;
}

export interface UpdateInventoryItem extends Partial<CreateInventoryItem> {
  id: string;
}

// Filter and Search Types
export interface InventoryFilters {
  areaId?: string;
  condition?: ItemCondition;
  searchTerm?: string;
  dateFrom?: string;
  dateTo?: string;
}

// Report Types
export interface ReportOptions {
  filters?: InventoryFilters;
  includeAreaSummary?: boolean;
  includeValueSummary?: boolean;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// DynamoDB Types (for Lambda functions)
export interface DynamoDBItem {
  PK: string;
  SK: string;
  GSI1PK?: string;
  GSI1SK?: string;
  [key: string]: any;
}

// JWT Payload
export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

// Context Types
export interface AuthContextType {
  user: AuthUser | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface InventoryContextType {
  items: InventoryItem[];
  areas: Area[];
  isLoading: boolean;
  error: string | null;
  fetchItems: (filters?: InventoryFilters) => Promise<void>;
  fetchAreas: () => Promise<void>;
  createItem: (item: CreateInventoryItem) => Promise<void>;
  updateItem: (item: UpdateInventoryItem) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  createArea: (area: Omit<Area, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
}
