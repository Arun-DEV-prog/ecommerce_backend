// ============= CUSTOMER TYPES =============
export interface Customer {
  id: number;
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  created_at: Date;
  updated_at: Date;
}

export type CustomerWithoutPassword = Omit<Customer, "id" | 'password' | "created_at" | "updated_at">;

export interface CreateCustomerDTO {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
}

export interface UpdateCustomerDTO {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
}

// ============= PRODUCT TYPES =============
export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  created_at: Date;
  updated_at: Date;
}



export interface CreateProductDTO {
  name: string;
  description?: string;
  price: number;
  stock?: number;
}

export interface UpdateProductDTO {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
}

// ============= ORDER TYPES =============
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export interface Order {
  id: number;
  customer_id: number;
  total_amount: number;
  status: OrderStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateOrderDTO {
  customer_id: number;
  items: OrderItemInput[];
}

export interface UpdateOrderDTO {
  status?: OrderStatus;
}

// ============= ORDER ITEMS TYPES =============
export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  created_at: Date;
}

export interface OrderItemInput {
  product_id: number;
  quantity: number;
}

// ============= ROLE TYPES =============
export type RoleName = 'superadmin' | 'admin' | 'manager' | 'customer';

export interface Role {
  id: number;
  name: RoleName;
  role: string;
 
  description: string | null;
  created_at: Date;
   password: string;
}

export interface CreateRoleDTO {
  name: RoleName;
  role: string;
  description?: string;
}

// ============= USER TYPES (Customer with Role) =============
export interface User extends Customer {
  role_id?: number;
  role?: Role;
}

export interface AuthPayload {
  id: number;
  email: string;
  name: string;
  role: RoleName;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: AuthPayload;
}

// ============= API RESPONSE TYPES =============
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ============= ERROR TYPES =============
export interface ApiError {
  status: number;
  message: string;
  code: string;
}

