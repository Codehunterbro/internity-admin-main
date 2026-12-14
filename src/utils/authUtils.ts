
import { NavigateFunction } from 'react-router-dom';

export const redirectBasedOnRole = async (navigate: NavigateFunction) => {
  try {
    // Directly redirect to admin dashboard
    navigate('/admin/dashboard');
  } catch (error) {
    console.error('Error redirecting:', error);
    navigate('/admin/dashboard');
  }
};
