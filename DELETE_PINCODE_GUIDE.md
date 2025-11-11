# Delete Pincode with WebSocket Update - Usage Guide

## Overview
This guide shows how to delete a delivery pincode and automatically update WebSocket subscriptions.

---

## How It Works

### 1. **Backend API**
```java
@DeleteMapping("/delete-pincode")
public ResponseEntity<Object> deletePincode(
    @RequestParam UUID id, 
    @RequestParam int pincode
)
```
- **Endpoint**: `DELETE /delivery/delete-pincode?id={partnerId}&pincode={pincode}`
- **Returns**: `"Pincode deleted successfully"` or error message

### 2. **Frontend Service** (`src/services/auth.ts`)
```typescript
export async function deleteDeliveryPincode(pincode: number): Promise<ProfileResponse>
```
- Calls the DELETE API
- Fetches updated profile (with new token)
- Returns updated user data with new pincodes array

### 3. **React Hook** (`src/hooks/useProfile.ts`)
```typescript
const { deletePincode } = useProfile();
```
- Manages loading and error states
- Calls the service function
- Returns updated user data

### 4. **Automatic WebSocket Update**
The WebSocket automatically reconnects when pincodes change:

```typescript
// src/hooks/useWebSocket.ts
const pincodes = useMemo(() => 
  user?.deliveryLocationsPincodes || [], 
  [user?.deliveryLocationsPincodes]  // Watches for changes
);
```

When `user.deliveryLocationsPincodes` changes:
1. WebSocket disconnects from old pincode channels
2. WebSocket reconnects to new pincode channels
3. Orders are automatically filtered by new pincodes

---

## Usage Example

### Component Code
```tsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../hooks/useProfile';

export function PincodeManager() {
  const { user, refreshProfile } = useAuth();
  const { deletePincode, loading, error } = useProfile();
  const [deletingPincode, setDeletingPincode] = useState<number | null>(null);

  const handleDeletePincode = async (pincode: number) => {
    try {
      setDeletingPincode(pincode);
      
      // Delete pincode
      const updatedUser = await deletePincode(pincode);
      
      if (updatedUser) {
        console.log('✅ Pincode deleted successfully');
        console.log('📍 New pincodes:', updatedUser.deliveryLocationsPincodes);
        
        // Refresh auth context to update user state
        await refreshProfile();
        
        // WebSocket will automatically reconnect with new pincodes
        alert('Pincode deleted successfully!');
      } else {
        alert('Failed to delete pincode: ' + error);
      }
    } catch (err) {
      console.error('Error deleting pincode:', err);
      alert('An error occurred while deleting pincode');
    } finally {
      setDeletingPincode(null);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Delivery Pincodes</h2>
      
      {/* Display current pincodes */}
      <div className="space-y-2">
        {user?.deliveryLocationsPincodes?.map((pincode) => (
          <div 
            key={pincode} 
            className="flex items-center justify-between p-3 bg-white border rounded-lg"
          >
            <span className="font-medium">{pincode}</span>
            
            <button
              onClick={() => handleDeletePincode(pincode)}
              disabled={loading || deletingPincode === pincode}
              className="px-3 py-1 text-sm text-white bg-red-600 rounded hover:bg-red-700 disabled:opacity-50"
            >
              {deletingPincode === pincode ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        ))}
      </div>
      
      {/* Show loading state */}
      {loading && (
        <div className="mt-4 text-blue-600">
          Processing...
        </div>
      )}
      
      {/* Show error */}
      {error && (
        <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}
    </div>
  );
}
```

---

## Complete Flow

```
User clicks "Delete" button
    ↓
handleDeletePincode(pincode) called
    ↓
deletePincode(pincode) → API call
    ↓
Backend deletes pincode from array
    ↓
Backend returns "Pincode deleted successfully"
    ↓
Frontend fetches updated profile
    ↓
getDeliveryProfile() → API call
    ↓
Backend returns { user: {...}, token: "new-jwt" }
    ↓
Frontend stores new token
    ↓
Frontend updates user state
    ↓
refreshProfile() updates AuthContext
    ↓
user.deliveryLocationsPincodes changes
    ↓
useWebSocket detects pincode change (useMemo dependency)
    ↓
WebSocket disconnects old subscriptions
    ↓
WebSocket connects to new pincode channels
    ↓
Orders automatically updated for new pincodes
```

---

## WebSocket Auto-Update Logic

The WebSocket hook automatically handles pincode changes:

```typescript
// src/hooks/useWebSocket.ts

// Watch for pincode changes
const pincodes = useMemo(() => 
  user?.deliveryLocationsPincodes || [], 
  [user?.deliveryLocationsPincodes]
);

// Reconnect when pincodes change
useEffect(() => {
  if (!pincodes || pincodes.length === 0) {
    return;
  }

  // Disconnect old connections
  WebSocketService.disconnect();
  
  // Connect with new pincodes
  WebSocketService.connectWebSocketMultiPincode(pincodes, {
    onConnect: () => {
      console.log('✅ WebSocket connected with new pincodes:', pincodes);
    },
    onDisconnect: () => {
      console.log('⚠️ WebSocket disconnected');
    },
    onMessage: (order) => {
      console.log('📦 New order received for updated pincodes');
    },
    onError: (error) => {
      console.error('❌ WebSocket error:', error);
    }
  });

  return () => {
    WebSocketService.disconnect();
  };
}, [pincodes]); // Dependency on pincodes array
```

---

## Key Features

### ✅ Automatic WebSocket Reconnection
- No manual WebSocket management required
- Automatically subscribes to new pincode channels
- Automatically unsubscribes from deleted pincode channels

### ✅ Real-time Order Updates
- Orders are filtered by current pincodes
- When pincode deleted, orders for that pincode stop appearing
- When pincode added, orders for new pincode start appearing

### ✅ Token Refresh
- Backend returns new JWT after pincode deletion
- Frontend automatically updates token
- User state synced with backend

### ✅ Error Handling
- Validates pincode exists before deletion
- Returns meaningful error messages
- Prevents deletion if pincode not found

---

## API Response Examples

### Success Response
```
"Pincode deleted successfully"
```

### Error Responses
```
"Delivery partner not found"
"Pincode not found for this delivery partner"
"An error occurred while deleting the pincode"
```

---

## Testing

### Manual Test
1. Login as delivery partner
2. Navigate to pincode management page
3. Click "Delete" on a pincode
4. Verify:
   - Loading state shows
   - Success message appears
   - Pincode removed from list
   - WebSocket reconnects (check console)
   - Orders update to exclude deleted pincode

### Console Logs
```
🗑️ Deleting pincode: 123456
✅ Pincode deleted, response: "Pincode deleted successfully"
🔄 Fetching updated profile after pincode deletion
✅ Profile refreshed after pincode deletion
📍 Updated pincodes: [123457, 675487, 987651, 678901]
🔌 Disconnecting WebSocket
🔌 Connecting WebSocket for pincodes: [123457, 675487, 987651, 678901]
✅ WebSocket connected
```

---

## Summary

**Delete pincode with automatic WebSocket update:**

1. ✅ Call `deletePincode(pincode)` from `useProfile()` hook
2. ✅ API deletes pincode from delivery partner
3. ✅ Frontend fetches updated profile (new pincodes array)
4. ✅ AuthContext refreshes user state
5. ✅ WebSocket detects pincode change
6. ✅ WebSocket automatically reconnects with new pincodes
7. ✅ Orders automatically filtered by new pincodes

**No manual WebSocket management required!** 🎉
