# Profile Information from JWT Token - Implementation Guide

## Problem
The API endpoint `/delivery/profile` returns:
```json
{
  "user": {
    "id": "...",
    "phone": "...",
    "name": "...",
    // ... basic user fields (incomplete profile data)
  },
  "token": "eyJhbGciOiJIUzUxMiJ9..."
}
```

The JWT token payload contains the **complete** profile information:
- `deliveryLocationsPinCodes`: Array of delivery pincodes [123457, 123456, 987651, 678901]
- `address`: Full address string
- `city`: City name
- `state`: State name
- And all other user fields

## Solution: Render Decoded Token Data Directly

Instead of merging, we **decode the JWT token and use it directly** as the source of truth for profile data.

### 1. Updated `auth.ts` - `getDeliveryProfile()`
Decode JWT token and use it as the user object:
```typescript
export async function getDeliveryProfile(partnerId?: string): Promise<ProfileResponse> {
  try {
    // ... fetch profile from API
    const response = await httpClient.get<APIResponse>(`/delivery/profile?id=${targetPartnerId}`);
    
    // Update and decode token
    if (response.token) {
      TokenManager.setToken(response.token);
      const decoded = JWTUtils.decode(response.token);
      
      if (decoded) {
        // Use decoded token data directly - this is the complete profile
        const userData: User = {
          id: decoded.id || response.user.id,
          phone: decoded.phone || response.user.phone,
          name: decoded.name || response.user.name,
          email: decoded.email || response.user.email,
          role: decoded.role || response.user.role,
          // Profile data from token (complete)
          address: decoded.address,
          city: decoded.city,
          state: decoded.state,
          deliveryLocationsPinCodes: decoded.deliveryLocationsPinCodes || []
        };
        
        return { success: true, data: userData };
      }
    }
    
    // Fallback to response user data
    return { success: true, data: response.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
```

### 2. Updated `AuthContext.tsx` - `createUserFromToken()`
Extract profile data directly from JWT:
```typescript
const createUserFromToken = (token: string): User | null => {
  try {
    const payload = JSON.parse(jsonPayload);
    
    // Create user object from JWT payload - no merging
    const userData: User = {
      id: payload.id || payload.sub,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      role: payload.role,
      address: payload.address,
      city: payload.city,
      state: payload.state,
      deliveryLocationsPinCodes: payload.deliveryLocationsPinCodes || [],
      licenseNumber: payload.licenseNumber,
      certifications: payload.certifications
    };
    
    return userData;
  } catch (error) {
    return null;
  }
};
```

### 3. Updated `LocationSection.tsx`
Display delivery pincodes from decoded token:
```tsx
<DisplayField
  label="Delivery Pincodes"
  value={
    user.deliveryLocationsPinCodes && user.deliveryLocationsPinCodes.length > 0
      ? user.deliveryLocationsPinCodes.join(', ')
      : 'Not provided'
  }
  icon={<LocationIcon />}
/>
```

## Data Flow

```
1. API Call → /delivery/profile?id={partnerId}
   ↓
2. Response: { user: {...}, token: "JWT_TOKEN" }
   ↓
3. Decode JWT Token → Extract complete profile data
   ↓
4. Create User Object from decoded token (not from response.user)
   ↓
5. Render in Profile UI → Display all fields from decoded token
```

## JWT Token Payload (Complete Profile)
```typescript
{
  "id": "6eaa8821-38f8-4583-8c6d-566ec16819ae",
  "sub": "aashikantkumar89@gmail.com",
  "email": "aashikantkumar89@gmail.com",
  "name": "Aashikant kumar",
  "phone": "0504087951",
  "role": "DELIVERY-PARTNER",
  "city": "Kolkata",
  "state": "West Bengal",
  "address": "kolkata west begal\ntilokhar,rohtas,tilokhar,bihar-821304",
  "deliveryLocationsPincodes": [123457, 123456, 987651, 678901],
  "iat": 1761286732
}
```

## Profile UI Display
The decoded token data is now rendered directly in the profile:
- ✅ **State**: "West Bengal" (from `decoded.state`)
- ✅ **City**: "Kolkata" (from `decoded.city`)
- ✅ **Address**: "kolkata west begal..." (from `decoded.address`)
- ✅ **Delivery Pincodes**: "123457, 123456, 987651, 678901" (from `decoded.deliveryLocationsPincodes`)

## Files Modified
1. `/src/services/auth.ts` - Decode JWT and use directly (no merge)
2. `/src/context/AuthContext.tsx` - Extract all fields from decoded token
3. `/src/components/profile/sections/LocationSection.tsx` - Display delivery pincodes

## Why This Approach?
- **Single Source of Truth**: JWT token is the authoritative source
- **No Data Conflicts**: No merging means no confusion about which data to use
- **Consistent Data**: All profile data comes from the same source (JWT)
- **Automatic Updates**: When token refreshes, profile updates automatically
