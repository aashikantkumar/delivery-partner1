import { useState, useCallback } from 'react';
import { 
  updateUserProfile, 
  getDeliveryProfile, 
  deleteDeliveryPincode,
  updateDeliveryPincodes 
} from '../services/auth';
import type { User } from '../types/user';

export function useProfile() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch delivery profile - uses getDeliveryProfile which updates token
   */
  const fetchProfile = useCallback(async (): Promise<User | null> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔍 Fetching delivery profile...');
      const result = await getDeliveryProfile();
      
      if (result.success && result.data) {
        console.log('✅ Profile fetched successfully:', result.data);
        return result.data;
      } else {
        const errorMsg = result.error || 'Failed to fetch profile';
        console.error('❌ Profile fetch failed:', errorMsg);
        setError(errorMsg);
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('❌ Profile fetch error:', errorMessage);
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (profileData: Partial<User>): Promise<User | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await updateUserProfile(profileData);
      if (result.success && result.data) {
        return result.data;
      } else {
        setError(result.error || 'Failed to update profile');
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPartnerProfile = useCallback(async (id: string): Promise<User | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await getDeliveryProfile(id);
      
      console.log('=== getDeliveryProfile Result ===');
      console.log('Success:', result.success);
      console.log('Has data:', !!result.data);
      console.log('Full data:', result.data);
      console.log('Error:', result.error);
      console.log('=== End Result ===');
      
      if (result.success && result.data) {
        console.log('✅ getDeliveryProfile returned data:', result.data);
        return result.data;
      } else {
        console.log('❌ getDeliveryProfile returned null/undefined or failed');
        setError(result.error || 'Failed to fetch partner profile');
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.log('❌ getDeliveryProfile threw error:', errorMessage);
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Update delivery pincodes
   * This will also trigger WebSocket re-subscription in AuthContext
   */
  const updatePincodes = useCallback(async (pincodes: number[]): Promise<User | null> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('📍 Updating pincodes:', pincodes);
      const result = await updateDeliveryPincodes(pincodes);
      
      if (result.success && result.data) {
        console.log('✅ Pincodes updated successfully, updated profile:', result.data);
        return result.data;
      } else {
        const errorMsg = result.error || 'Failed to update pincodes';
        console.error('❌ Pincode update failed:', errorMsg);
        setError(errorMsg);
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('❌ Pincode update error:', errorMessage);
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Delete a delivery pincode
   * This will also trigger WebSocket re-subscription in AuthContext
   */
  const deletePincode = useCallback(async (pincode: number): Promise<User | null> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🗑️ Deleting pincode:', pincode);
      const result = await deleteDeliveryPincode(pincode);
      
      if (result.success && result.data) {
        console.log('✅ Pincode deleted successfully, updated profile:', result.data);
        return result.data;
      } else {
        const errorMsg = result.error || 'Failed to delete pincode';
        console.error('❌ Pincode deletion failed:', errorMsg);
        setError(errorMsg);
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('❌ Pincode deletion error:', errorMessage);
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    fetchProfile,
    updateProfile,
    fetchPartnerProfile,
    updatePincodes,
    deletePincode,
    clearError: () => setError(null)
  };
}