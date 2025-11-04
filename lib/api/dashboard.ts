import apiClient from './client';
import { API_ENDPOINTS } from '@/config/constants';
import { DashboardStats, ChartData, ApiResponse } from '@/types';

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await apiClient.get<ApiResponse<DashboardStats>>(
    API_ENDPOINTS.DASHBOARD_STATS
  );
  
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Failed to fetch dashboard stats');
  }
  
  return response.data.data;
};

/**
 * Get chart data for dashboard
 */
export const getChartData = async (): Promise<ChartData> => {
  const response = await apiClient.get<ApiResponse<ChartData>>(
    API_ENDPOINTS.DASHBOARD_CHART_DATA
  );
  
  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || 'Failed to fetch chart data');
  }
  
  return response.data.data;
};
