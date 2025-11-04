import apiClient from './client';
import { API_ENDPOINTS } from '@/config/constants';
import { LoginCredentials, User, ApiResponse } from '@/types';

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    roles: Array<{
      id: string;
      name: string;
      permissions: Array<{
        id: string;
        name: string;
        resource: string;
        action: string;
      }>;
    }>;
  };
}

/**
 * Login user
 */
export const login = async (credentials: LoginCredentials): Promise<{ user: User; tokens: { accessToken: string; refreshToken: string } }> => {
  try {
    // Log the credentials being sent
    console.log('Login credentials:', credentials);
    
    // Transform credentials to match backend expectations
    const loginData = {
      usernameOrEmail: credentials.email, // Backend expects usernameOrEmail
      password: credentials.password
    };

    console.log('Sending login request to:', API_ENDPOINTS.LOGIN);
    console.log('Request payload:', JSON.stringify(loginData, null, 2));

    const response = await apiClient.post<LoginResponse>(
      API_ENDPOINTS.LOGIN,
      loginData,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    
    console.log('Login response:', response.data);
    
    const { accessToken, refreshToken } = response.data;
    
    // Decode the access token to get user info
    const decodedToken = JSON.parse(atob(accessToken.split('.')[1]));
    
    // Create a user object from the decoded token
    const user: User = {
      id: decodedToken.id,
      email: decodedToken.email || '',
      name: decodedToken.name || '',
      roles: decodedToken.roles ? decodedToken.roles.map((role: string) => ({
        id: role,
        name: role,
        permissions: decodedToken.permissions ? decodedToken.permissions.map((perm: string) => ({
          id: perm,
          name: perm,
          resource: perm.split('_')[1] || '',
          action: perm.split('_')[0] || ''
        })) : []
      })) : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    return {
      user,
      tokens: {
        accessToken,
        refreshToken
      }
    };
  } catch (error: any) {
    console.error('Login error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    
    const errorMessage = error.response?.data?.message || 'Login failed';
    throw new Error(errorMessage);
  }
};

/**
 * Logout user
 */
export const logout = async (): Promise<void> => {
  await apiClient.post(API_ENDPOINTS.LOGOUT);
};

/**
 * Get current user profile
 */
export const getCurrentUser = async (): Promise<User> => {
  const response = await apiClient.get<ApiResponse<User>>(API_ENDPOINTS.ME);
  
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Failed to fetch user');
  }
  
  return response.data.data;
};

/**
 * Get user permissions
 */
export const getUserPermissions = async (): Promise<string[]> => {
  const response = await apiClient.get<ApiResponse<string[]>>(API_ENDPOINTS.USER_PERMISSIONS);
  
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Failed to fetch permissions');
  }
  
  return response.data.data;
};
