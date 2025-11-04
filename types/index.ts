// Authentication Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
}

// User & Role Types
export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string; // 'create', 'read', 'update', 'delete', 'manage'
  description?: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  roles: Role[];
  createdAt: string;
  updatedAt: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

// Dashboard Types
export interface DashboardStats {
  totalUsers: number;
  totalRevenue: number;
  activeProjects: number;
  pendingTasks: number;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
  }[];
}

// Notification Types
export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// Theme Types
export type Theme = 'light' | 'dark' | 'system';

// Route Types
export interface ProtectedRoute {
  path: string;
  requiredPermissions?: string[];
  requiredRoles?: string[];
}
