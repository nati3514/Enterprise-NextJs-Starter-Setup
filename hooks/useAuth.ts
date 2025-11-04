import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { login as apiLogin, logout as apiLogout, getCurrentUser } from '@/lib/api/auth';
import { LoginCredentials } from '@/types';
import toast from 'react-hot-toast';
import { useEffect } from 'react';

export const useAuth = () => {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, login, logout, setUser, setLoading } = useAuthStore();

  /**
   * Login user
   */
  const handleLogin = async (credentials: LoginCredentials) => {
    try {
      setLoading(true);
      const { user, tokens } = await apiLogin(credentials);
      login(user, tokens.accessToken, tokens.refreshToken);
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout user
   */
  const handleLogout = async () => {
    try {
      await apiLogout();
      logout();
      toast.success('Logged out successfully');
      router.push('/login');
    } catch (error: any) {
      // Logout locally even if API call fails
      logout();
      toast.error('Logout completed with errors');
      router.push('/login');
    }
  };

  /**
   * Refresh user data
   */
  const refreshUser = async () => {
    try {
      const userData = await getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error('Failed to refresh user data:', error);
    }
  };

  /**
   * Initialize auth state on mount
   */
  useEffect(() => {
    const initAuth = async () => {
      if (isAuthenticated && !user) {
        try {
          await refreshUser();
        } catch (error) {
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading,
    login: handleLogin,
    logout: handleLogout,
    refreshUser,
  };
};
