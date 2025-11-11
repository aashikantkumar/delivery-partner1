// src/services/api.ts

import { httpClient } from './httpClient';
import { TokenManager } from '../utils/tokenManager';
import { JWTUtils } from './jwtUtils';
import type { User, ProfileResponse } from '../types/user';

// Add missing FoodPartner type
export interface FoodPartner {
  name: string;
  email: string;
  phone: string;
  password: string;
  restaurantName?: string;
  address?: string;
  licenseNumber?: string;
  state?: string;
  city?: string;
  certifications?: string;
  chartId?: string;
  id?: string;
}

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://api.rozomeal.com";

// ===== Generic Request Function =====
async function request<T>(
  endpoint: string,
  method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
  body: unknown = null,
  auth: boolean = true
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };

  console.log("Request debug:", { endpoint, method, auth, body });
  console.log("Full URL will be:", `${API_BASE_URL}${endpoint}`);

  if (auth) {
    const token = TokenManager.getToken();
    console.log("Token check:", { auth, token: token ? "exists" : "none" });
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  console.log("Final headers:", headers);
  console.log("Request body:", body);

  const options: RequestInit = { method, headers };
  if (body) options.body = JSON.stringify(body);

  console.log("Full fetch options:", options);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

    console.log("Response status:", response.status);
    console.log(
      "Response headers:",
      Object.fromEntries(response.headers.entries())
    );

    if (!response.ok) {
      const errorMessage = await response.text();
      throw new Error(errorMessage || `HTTP error! status: ${response.status}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    } else {
      return await response.text() as T;
    }
  } catch (error) {
    console.error('Request completely failed:', error);
    throw error;
  }
}

// ===== Auth Helpers ===== (Only one logout function)
export function isLoggedIn(): boolean {
  return TokenManager.hasValidToken();
}

export function logout(): void {
  console.log('Logging out...');
  
  setTimeout(() => {
    TokenManager.removeToken();
    localStorage.clear();
    window.location.reload();
  }, 800);
}

// ===== Fixed Login Function =====
export async function login(email: string, password: string): Promise<string> {
  console.log('Attempting login for:', email);
  
  try {
    const response = await fetch(
      `${API_BASE_URL}/auth/login?email=${encodeURIComponent(
        email
      )}&password=${encodeURIComponent(password)}`,
      { 
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('Login response status:', response.status);

    if (!response.ok) {
      const errorMessage = await response.text();
      console.error('Login failed with status:', response.status, 'Message:', errorMessage);
      throw new Error(errorMessage || 'Login failed');
    }

    const token = await response.text();
    console.log('Received token from server:', token ? 'Token received' : 'No token');
    
    // Basic validation - just check if token exists and looks like JWT
    if (!token || token.trim() === '') {
      throw new Error('No token received from server');
    }
    
    // Basic JWT format check (should have 3 parts separated by dots)
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      console.error('Invalid token format - not a proper JWT:', token);
      throw new Error('Invalid token format received from server');
    }

    // Optional: Try to decode the token to see its contents (for debugging)
    try {
      const decoded = JWTUtils.decode(token);
      console.log('Token decoded successfully:', {
        user: decoded?.name || 'Unknown',
        email: decoded?.email || 'Unknown',
        exp: decoded?.exp ? new Date(decoded.exp * 1000) : 'No expiry'
      });
    } catch (decodeError) {
      console.warn('Could not decode token for debugging:', decodeError);
      // Don't throw error here - maybe the token format is different
    }

    console.log('Login successful, storing token');
    TokenManager.setToken(token);
    
    return token;
  } catch (error) {
    console.error('Login process failed:', error);
    throw error;
  }
}

// ===== Updated Profile Functions with Query Parameters =====

/**
 * GET Current User Profile - Uses /food-partner/profile?id={userId}
 */
export async function getCurrentUserProfile(): Promise<ProfileResponse> {
  try {
    const token = TokenManager.getToken();
    console.log('Profile fetch - token exists:', !!token);
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Extract user ID from token
    const userId = JWTUtils.getUserId(token);
    console.log('Extracted user ID for profile:', userId);

    if (!userId) {
      throw new Error('Could not extract user ID from token');
    }
    
    if (!TokenManager.hasValidToken()) {
      throw new Error('No valid authentication token found');
    }

    // GET profile endpoint with query parameter
    console.log('Making profile request to:', `/delivery/profile?id=${userId}`);
    const profileData = await httpClient.get<User>(`/delivery/profile?id=${userId}`);

    return {
      success: true,
      data: profileData
    };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * UPDATE User Profile - Handles backend returning "Updated" string
 */
export async function updateUserProfile(profileData: Partial<User>): Promise<ProfileResponse> {
  try {
    const token = TokenManager.getToken();
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const userId = JWTUtils.getUserId(token);
    if (!userId) {
      throw new Error('Could not extract user ID from token');
    }

    console.log('Updating profile for user ID:', userId);
    console.log('Update data:', profileData);
    
    const responseData = await httpClient.put<string>(`/delivery/update?id=${userId}`, profileData);
    
    console.log('=== UPDATE RESPONSE DEBUG ===');
    console.log('Raw response:', responseData);
    console.log('Response type:', typeof responseData);
    console.log('=== END DEBUG ===');
    
    // Handle backend response
    if (typeof responseData === 'string') {
      if (responseData === 'Updated') {
        console.log('✅ Backend confirmed update successful');
        
        // Since backend only returns "Updated", we need to fetch the updated profile
        const updatedProfile = await getCurrentUserProfile();
        
        if (updatedProfile.success && updatedProfile.data) {
          console.log('✅ Got updated profile after successful update:', updatedProfile.data);
          return updatedProfile;
        } else {
          // Fallback: return current profile from token
          const tokenProfile = TokenManager.getUserProfileFromToken();
          if (tokenProfile) {
            console.log('✅ Using profile from token as fallback:', tokenProfile);
            return {
              success: true,
              data: tokenProfile
            };
          } else {
            throw new Error('Profile updated but could not retrieve updated data');
          }
        }
      } else if (responseData === 'Some went wrong') {
        throw new Error('Backend reported: Something went wrong');
      } else if (responseData.includes('.')) {
        // Handle JWT token response (in case backend changes to return JWT)
        console.log('Backend returned JWT token, decoding...');
        
        const decodedProfile = JWTUtils.decode(responseData);
        if (decodedProfile && decodedProfile.id) {
          const userProfile: User = {
            id: decodedProfile.id,
            name: decodedProfile.name || '',
            email: decodedProfile.email || '',
            role: decodedProfile.role || '',
            phone: decodedProfile.phone || '',
            address: decodedProfile.address,
            state: decodedProfile.state,
            city: decodedProfile.city,
            deliveryLocationsPincodes: decodedProfile.deliveryLocationsPincodes || []
          };
          
          return {
            success: true,
            data: userProfile
          };
        } else {
          throw new Error('Invalid JWT in update response');
        }
      } else {
        throw new Error(`Unexpected response: ${responseData}`);
      }
    } else {
      throw new Error(`Invalid response format: ${typeof responseData}`);
    }
    
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * GET Delivery Profile - Returns user object and updated token
 * API Response: { user: {...}, token: "..." }
 */
export async function getDeliveryProfile(partnerId?: string): Promise<ProfileResponse> {
  try {
    const token = TokenManager.getToken();
    
    if (!token) {
      console.warn('⚠️ No token found, but not logging out (might be initial load)');
      return {
        success: false,
        error: 'No authentication token found'
      };
    }

    // If no partnerId provided, extract from token
    let targetPartnerId = partnerId;
    if (!targetPartnerId) {
      targetPartnerId = JWTUtils.getPartnerId(token) ?? JWTUtils.getUserId(token) ?? undefined;
    }

    console.log('📡 Getting delivery partner profile for ID:', targetPartnerId);

    if (!targetPartnerId) {
      console.warn('⚠️ Could not determine partner ID from token');
      return {
        success: false,
        error: 'Could not determine partner ID'
      };
    }
    
    // Check token validity but don't throw error
    if (!TokenManager.hasValidToken()) {
      console.warn('⚠️ Token might be expired, but attempting request anyway');
    }

    // Import the APIProfileResponse type
    type APIResponse = { user: User; token: string };
    
    // GET profile endpoint - API returns { user, token }
    const response = await httpClient.get<APIResponse>(`/delivery/profile?id=${targetPartnerId}`);
    
    console.log('✅ Profile API Response:', response);
    
    // Update token if provided
    if (response.token) {
      console.log('🔄 Updating token from profile response');
      TokenManager.setToken(response.token);
      
      // Decode and log the new token
      const decoded = JWTUtils.decode(response.token);
      console.log('🔓 Decoded token payload:', decoded);
      
      if (decoded) {
        // Use decoded token data to get pincodes (backend sends deliveryLocationsPincodes in JWT)
        const userData: User = {
          id: decoded.id || response.user.id,
          phone: decoded.phone || response.user.phone,
          name: decoded.name || response.user.name,
          email: decoded.email || response.user.email,
          role: decoded.role || response.user.role,
          // Profile data from token
          address: decoded.address || response.user.address,
          city: decoded.city || response.user.city,
          state: decoded.state || response.user.state,
          // Backend sends deliveryLocationsPincodes (lowercase 'c') in JWT
          deliveryLocationsPincodes: decoded.deliveryLocationsPincodes || decoded.deliveryLocationsPinCodes || []
        };
        
        console.log('👤 User data from decoded token:', userData);
        
        return {
          success: true,
          data: userData
        };
      }
    }
    
    // Fallback to response user data if no token
    console.log('⚠️ No token provided, using response user data');
    return {
      success: true,
      data: response.user
    };
  } catch (error) {
    console.error('❌ Error fetching delivery partner profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Add or Update Delivery Pincodes
 * Endpoint: PUT /delivery/update-pincodes?id={partnerId}&pincodes=800030,800020,800001
 * Pincodes are sent as querydeliveryLocationsPinCodes parameters (comma-separated)
 */
export async function updateDeliveryPincodes(pincodes: number[]): Promise<ProfileResponse> {
  try {
    const token = TokenManager.getToken();
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const partnerId = JWTUtils.getUserId(token);
    
    if (!partnerId) {
      throw new Error('Could not determine partner ID');
    }

    console.log('📍 Updating delivery pincodes:', pincodes);

    // Convert pincodes array to comma-separated string for query params
    const pincodesParam = pincodes.join(',');
    
    // PUT request with pincodes as query parameter
    const response = await httpClient.put<{ user: User; token: string }>(
      `/delivery/update-pincodes?id=${partnerId}&newPincodes=${pincodesParam}`,
      null // No body needed since pincodes are in query params
    );

    console.log('✅ Pincodes updated:', response);

    // Update token if provided
    if (response.token) {
      console.log('🔄 Updating token after pincode change');
      TokenManager.setToken(response.token);
      
      // Decode and log the new token
      const decoded = JWTUtils.decode(response.token);
      console.log('🔓 Decoded new token:', decoded);
    }

    // Fetch the updated profile to get latest data
    console.log('🔄 Fetching updated profile after pincode change');
    const updatedProfile = await getDeliveryProfile(partnerId);
    
    if (updatedProfile.success && updatedProfile.data) {
      console.log('✅ Profile refreshed after pincode update');
      return {
        success: true,
        data: updatedProfile.data
      };
    }

    return {
      success: true,
      data: response.user
    };
  } catch (error) {
    console.error('❌ Error updating pincodes:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Delete a Delivery Pincode
 * Endpoint: DELETE /delivery/delete-pincode?id={partnerId}&pincode={pincode}
 * Returns: "Pincode deleted successfully" or error message
 */
export async function deleteDeliveryPincode(pincode: number): Promise<ProfileResponse> {
  try {
    const token = TokenManager.getToken();
    
    if (!token) {
      throw new Error('No authentication token found');
    }

    const partnerId = JWTUtils.getUserId(token);
    
    if (!partnerId) {
      throw new Error('Could not determine partner ID');
    }

    console.log('🗑️ Deleting delivery pincode:', pincode);

    // DELETE request with pincode as query parameter
    const response = await httpClient.delete<string>(
      `/delivery/delete-pincode?id=${partnerId}&pincode=${pincode}`
    );

    console.log('✅ Pincode deleted, response:', response);

    // Fetch the updated profile to get latest data and refresh token
    console.log('🔄 Fetching updated profile after pincode deletion');
    const updatedProfile = await getDeliveryProfile(partnerId);
    
    if (updatedProfile.success && updatedProfile.data) {
      console.log('✅ Profile refreshed after pincode deletion');
      console.log('📍 Updated pincodes:', updatedProfile.data.deliveryLocationsPincodes);
      
      return {
        success: true,
        data: updatedProfile.data
      };
    }

    // If profile refresh failed, still return success but without updated data
    return {
      success: true
    };
  } catch (error) {
    console.error('❌ Error deleting pincode:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Register Delivery Partner
export function registerDeliveryPartner(user: FoodPartner) {
  return request<{ message: string }>("/auth/register-delivery-partner", "POST", user, false);
}

// Test function that mimics Postman exactly
export async function registerDeliveryPartnerDirect(
  user: FoodPartner
): Promise<{ success: boolean; message: string }> {
  console.log("Testing direct registration like Postman:", user);

  try {
    const response = await fetch(`${API_BASE_URL}/auth/register-delivery-partner`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(user)
    });

    if (!response.ok) {
      const errorMessage = await response.text();
      throw new Error(errorMessage || 'Registration failed');
    }

    const result = await response.text();
    return {
      success: true,
      message: result
    };
  } catch (error) {
    console.error('Registration failed:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
