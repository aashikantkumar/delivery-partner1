# Profile & Pincode Management - Implementation Summary

## Overview
Updated the delivery partner profile system to handle the API response structure, decode JWT tokens, update tokens automatically, and manage delivery location pincodes as an array.

## Changes Made

### 1. Type Updates

#### `src/types/user.ts`
- Added `deliveryLocationsPinCodes?: number[]` field to User interface
- Created `APIProfileResponse` interface for API response structure
- Updated `ProfileResponse` to include success/error fields for service layer

#### `src/types/jwt.ts`
- Kept `deliveryLocationsPinCodes?: number[]` in JWT payload
- This field is populated when token is decoded

### 2. Service Layer Updates

#### `src/services/auth.ts`
- **`getDeliveryProfile()`**: 
  - Now calls `/delivery/profile?id={partnerId}` endpoint
  - Receives `{ user: {...}, token: "..." }` response
  - Automatically updates token using `TokenManager.setToken()`
  - Decodes new token and logs the payload
  - Returns user data with `deliveryLocationsPinCodes` array
  
- **`updateDeliveryPincodes()`**: NEW function
  - Endpoint: `PUT /delivery/pincodes?id={partnerId}`
  - Sends: `{ deliveryLocationsPinCodes: [800030, 800020] }`
  - Updates only the pincodes
  - Returns updated user data and new token

### 3. Hook Updates

#### `src/hooks/useProfile.ts`
- `fetchProfile()` now uses `getDeliveryProfile()` instead of `getCurrentUserProfile()`
- Automatically updates token when profile is fetched
- Added detailed logging for debugging

### 4. Context Updates

#### `src/context/AuthContext.tsx`
- `refreshProfile()` now uses `getDeliveryProfile()`
- Automatically updates token when profile is refreshed
- Updates `tokenInfo` state with decoded new token

### 5. UI Components

#### NEW: `src/components/profile/PincodeManager.tsx`
A comprehensive pincode management component with:
- **Display Mode**: Shows all pincodes as badges with MapPin icons
- **Edit Mode**: 
  - Add new pincodes with validation (must be 6 digits)
  - Remove existing pincodes
  - Duplicate detection
  - Real-time error messages
  - Summary counter
- **Features**:
  - Input accepts only numbers
  - Auto-limits to 6 digits
  - Enter key support
  - Beautiful UI with cards and badges

#### Updated: `src/components/profile/sections/LocationSection.tsx`
- Now displays `deliveryLocationsPinCodes` array using `PincodeManager`
- Shows primary pincode separately
- Read-only mode (`isEditing={false}`)

#### Updated: `src/components/profile/forms/LocationForm.tsx`
- Added `PincodeManager` component in edit mode
- Added `onPincodesChange` prop to handle pincode updates
- Changed primary pincode input from `type="number"` to `type="text"` with `maxLength={6}`

#### Updated: `src/pages/dashboard/ProfilePage.tsx`
- Added `deliveryLocationsPinCodes: []` to formData state
- Created `handlePincodesChange()` function
- Passed handler to `LocationForm`
- Pincodes are now part of profile update payload

## API Integration

### Profile Endpoint Response
```typescript
{
  "user": {
    "id": "6eaa8821-38f8-4583-8c6d-566ec16819ae",
    "phone": "0504087951",
    "name": "Aashikant kumar",
    "email": "aashikantkumar89@gmail.com",
    "role": "DELIVERY-PARTNER",
    ...
  },
  "token": "eyJhbGciOiJIUzUxMiJ9..."
}
```

### Token Decode
When the profile API returns a token, it is:
1. ✅ Stored using `TokenManager.setToken(token)`
2. ✅ Decoded using `JWTUtils.decode(token)`
3. ✅ Logged for debugging
4. ✅ Used to update AuthContext state

### Decoded Token Payload
```typescript
{
  "sub": "aashikantkumar89@gmail.com",
  "email": "aashikantkumar89@gmail.com",
  "name": "Aashikant kumar",
  "role": "DELIVERY-PARTNER",
  "id": "6eaa8821-38f8-4583-8c6d-566ec16819ae",
  "phone": "0504087951",
  "deliveryLocationsPinCodes": [800030, 800020],
  "iat": 1760909195
}
```

## User Flow

### Viewing Profile
1. User navigates to Profile page
2. `fetchProfile()` is called
3. API returns `{ user, token }`
4. Token is automatically updated
5. User data with pincodes is displayed
6. Pincodes shown as badges in `PincodeManager`

### Editing Pincodes
1. User clicks "Edit Profile"
2. `PincodeManager` switches to edit mode
3. User can:
   - Type 6-digit pincode
   - Click "Add" or press Enter
   - Remove pincodes by clicking X
4. Validation prevents:
   - Non-numeric input
   - Less than 6 digits
   - Duplicates
5. User clicks "Save Changes"
6. Profile update includes `deliveryLocationsPinCodes` array
7. Backend returns new token
8. Token is updated automatically
9. UI refreshes with new data

### Token Update Flow
```
Profile Fetch → API Response {user, token} 
              → TokenManager.setToken(token) 
              → JWTUtils.decode(token) 
              → Update AuthContext 
              → Refresh UI
```

## Benefits

1. **Automatic Token Refresh**: No manual token management needed
2. **Real-time Validation**: Prevents invalid pincodes
3. **User-Friendly UI**: Visual feedback with badges and icons
4. **Type Safety**: Full TypeScript coverage
5. **Error Handling**: Comprehensive error messages
6. **Logging**: Detailed console logs for debugging

## Testing Checklist

- [ ] Profile page loads with existing pincodes
- [ ] Can add new pincodes
- [ ] Cannot add invalid pincodes (less than 6 digits)
- [ ] Cannot add duplicate pincodes
- [ ] Can remove pincodes
- [ ] Token updates after profile fetch
- [ ] Token updates after profile save
- [ ] Decoded token contains correct data
- [ ] UI refreshes with new data
- [ ] Error messages display correctly

## Future Enhancements

1. **Pincode Autocomplete**: Suggest Indian pincodes
2. **Location Names**: Show city/area names for pincodes
3. **Bulk Import**: Upload CSV of pincodes
4. **Map View**: Visual map of delivery areas
5. **Distance Calculator**: Calculate delivery radius
6. **Separate Endpoint**: Use dedicated pincode update endpoint if available

## Notes

- The `updateDeliveryPincodes()` function assumes endpoint `/delivery/pincodes`
- Adjust endpoint URL based on actual backend API
- Token is stored in localStorage via `TokenManager`
- All pincode operations preserve existing data
