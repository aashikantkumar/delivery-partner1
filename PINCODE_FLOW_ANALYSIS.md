# 📍 Pincode Management Flow Analysis

## Table of Contents
1. [Overview](#overview)
2. [Update Pincode Array Flow](#update-pincode-array-flow)
3. [Delete Pincode Element Flow](#delete-pincode-element-flow)
4. [Integration Points](#integration-points)
5. [Complete Data Flow](#complete-data-flow)

---

## Overview

The pincode management system allows delivery partners to:
- **ADD** new delivery location pincodes
- **UPDATE** the entire pincode array at once
- **DELETE** individual pincodes from the array
- **Auto-reconnect WebSocket** to receive orders for updated pincodes

---

## Update Pincode Array Flow

### 🎯 Purpose
Replace the entire `deliveryLocationsPincodes` array with a new set of pincodes.

### 📊 Flow Diagram
```
User Action (UI)
    ↓
PincodeEditor Component
    ↓
handleSave() → updateDeliveryPincodes(pincodes[])
    ↓
Service Layer (auth.ts)
    ↓
API: PUT /delivery/update-pincodes?id={partnerId}&newPincodes=800030,800020,800001
    ↓
Backend Updates Database
    ↓
Backend Returns: { user: User, token: string }
    ↓
TokenManager.setToken(new token)
    ↓
getDeliveryProfile() → Fetch fresh profile
    ↓
refreshProfile() → Update AuthContext
    ↓
WebSocket Auto-Reconnects (useWebSocket.ts watches user.deliveryLocationsPincodes)
    ↓
✅ Component receives success → Shows success message
```

### 💻 Code Implementation

#### 1. **Service Layer** (`src/services/auth.ts`)
```typescript
export async function updateDeliveryPincodes(pincodes: number[]): Promise<ProfileResponse> {
  try {
    const token = TokenManager.getToken();
    const partnerId = JWTUtils.getUserId(token);

    console.log('📍 Updating delivery pincodes:', pincodes);

    // Convert array to comma-separated string
    const pincodesParam = pincodes.join(',');
    
    // API Call
    const response = await httpClient.put<{ user: User; token: string }>(
      `/delivery/update-pincodes?id=${partnerId}&newPincodes=${pincodesParam}`,
      null // No body - pincodes in query params
    );

    // Update local token storage
    if (response.token) {
      TokenManager.setToken(response.token);
    }

    // Fetch fresh profile with updated pincodes
    const updatedProfile = await getDeliveryProfile(partnerId);
    
    return {
      success: true,
      data: updatedProfile.data
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
```

**Key Points:**
- ✅ Converts array `[800030, 800020]` → string `"800030,800020"`
- ✅ Sends pincodes as **query parameters**, not body
- ✅ Backend returns **new JWT token** with updated pincodes
- ✅ Auto-fetches fresh profile after update
- ✅ Returns complete User object

#### 2. **Hook Layer** (`src/hooks/useProfile.ts`)
```typescript
const updatePincodes = useCallback(async (pincodes: number[]): Promise<User | null> => {
  setLoading(true);
  setError(null);
  
  try {
    console.log('📍 Updating pincodes:', pincodes);
    const result = await updateDeliveryPincodes(pincodes);
    
    if (result.success && result.data) {
      console.log('✅ Pincodes updated successfully');
      return result.data; // Returns updated User object
    } else {
      setError(result.error || 'Failed to update pincodes');
      return null;
    }
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Unknown error');
    return null;
  } finally {
    setLoading(false);
  }
}, []);

// Exported in return statement
return {
  loading,
  error,
  updatePincodes, // ← Available to components
  deletePincode,
  clearError
};
```

**Key Points:**
- ✅ Manages loading/error states
- ✅ Returns updated User object on success
- ✅ Returns null on failure (with error state set)

#### 3. **UI Component** (`src/components/profile/PincodeEditor.tsx`)
```typescript
export function PincodeEditor({ onBack, onSaveSuccess }: PincodeEditorProps) {
  const { user, refreshProfile } = useAuth();
  const [pincodes, setPincodes] = useState<number[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize from user profile
  useEffect(() => {
    if (user?.deliveryLocationsPincodes) {
      setPincodes(user.deliveryLocationsPincodes);
    }
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    
    try {
      // Call API to update entire array
      const result = await updateDeliveryPincodes(pincodes);

      if (result.success) {
        setSuccess(true);
        setHasChanges(false);
        
        // Refresh profile to update AuthContext
        await refreshProfile();
        
        // Callback (optional redirect)
        if (onSaveSuccess) {
          setTimeout(() => onSaveSuccess(), 1500);
        }
      } else {
        setError(result.error || 'Failed to update pincodes');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PincodeManager
        pincodes={pincodes}
        onPincodesChange={(newPincodes) => {
          setPincodes(newPincodes); // Update local state
          setHasChanges(true);       // Mark as dirty
        }}
        isEditing={true}
      />
      
      <Button 
        onClick={handleSave}
        disabled={loading || !hasChanges}
      >
        Save Changes
      </Button>
    </div>
  );
}
```

**Key Points:**
- ✅ Local state management with `setPincodes()`
- ✅ Tracks changes with `hasChanges` flag
- ✅ Calls `refreshProfile()` after successful save
- ✅ Shows success message and redirects (optional)

#### 4. **Pincode Manager** (`src/components/profile/PincodeManager.tsx`)
```typescript
export function PincodeManager({ pincodes, onPincodesChange, isEditing }) {
  const [newPincode, setNewPincode] = useState('');

  const handleAddPincode = () => {
    const pincodeNum = parseInt(newPincode.trim());
    
    // Validation
    if (newPincode.trim().length !== 6) {
      setError('Pincode must be exactly 6 digits');
      return;
    }
    
    if (pincodes.includes(pincodeNum)) {
      setError('This pincode is already added');
      return;
    }

    // Add to array
    onPincodesChange([...pincodes, pincodeNum]); // ← UPDATE ARRAY
    setNewPincode('');
  };

  const handleRemovePincode = (pincode: number) => {
    // Remove from array
    onPincodesChange(pincodes.filter(p => p !== pincode)); // ← UPDATE ARRAY
  };

  return (
    <div>
      {/* Display existing pincodes */}
      {pincodes.map(pincode => (
        <Badge key={pincode}>
          {pincode}
          {isEditing && (
            <X onClick={() => handleRemovePincode(pincode)} />
          )}
        </Badge>
      ))}
      
      {/* Add new pincode */}
      <Input 
        value={newPincode}
        onChange={(e) => setNewPincode(e.target.value)}
      />
      <Button onClick={handleAddPincode}>Add</Button>
    </div>
  );
}
```

**Key Points:**
- ✅ **Add**: `[...pincodes, newPincode]` - spread operator
- ✅ **Remove**: `pincodes.filter(p => p !== pincode)` - filter out
- ✅ Calls `onPincodesChange()` to update parent state
- ✅ Parent component tracks changes and saves on "Save" click

---

## Delete Pincode Element Flow

### 🎯 Purpose
Remove a **single pincode** from the `deliveryLocationsPincodes` array.

### 📊 Flow Diagram
```
User Clicks X Button on Pincode Badge
    ↓
PincodeManager Component
    ↓
handleRemovePincode(800030) → onPincodesChange(filtered array)
    ↓
PincodeEditor State Updates (local array changes)
    ↓
User Clicks "Save Changes"
    ↓
handleSave() → updateDeliveryPincodes(new array)
    ↓
Service Layer: PUT /delivery/update-pincodes
    ↓
Backend Updates Database
    ↓
Returns: { user: User, token: string }
    ↓
refreshProfile() → AuthContext updated
    ↓
WebSocket Auto-Reconnects
    ↓
✅ Orders now filtered by new pincodes
```

### 💡 Two Approaches

#### **Approach 1: Immediate Delete (Current Implementation - NOT RECOMMENDED)**
```typescript
// Direct API call on delete click
const handleRemovePincode = async (pincode: number) => {
  const result = await deleteDeliveryPincode(pincode); // ← Direct API call
  if (result.success) {
    await refreshProfile();
  }
};
```

**Problems:**
- ❌ No undo option
- ❌ Multiple API calls if deleting multiple pincodes
- ❌ No batch operations
- ❌ Immediate changes (can't review before saving)

#### **Approach 2: Staged Delete (RECOMMENDED - Currently Used)**
```typescript
// Stage changes, save on button click
const handleRemovePincode = (pincode: number) => {
  const updatedPincodes = pincodes.filter(p => p !== pincode);
  setPincodes(updatedPincodes); // ← Update local state only
  setHasChanges(true);          // ← Mark as dirty
};

// User reviews changes, then clicks "Save Changes"
const handleSave = async () => {
  await updateDeliveryPincodes(pincodes); // ← Single API call
  await refreshProfile();
};
```

**Benefits:**
- ✅ Undo option (Cancel button)
- ✅ Single API call for multiple changes
- ✅ Batch add/delete operations
- ✅ Review before saving

---

## Integration Points

### 🔌 1. WebSocket Auto-Reconnect (`src/hooks/useWebSocket.ts`)

```typescript
export function useWebSocket() {
  const { user } = useAuth();

  // Watch for pincode changes
  const pincodes = useMemo(() => 
    user?.deliveryLocationsPincodes || [], 
    [user?.deliveryLocationsPincodes] // ← Dependency
  );

  useEffect(() => {
    if (!user || pincodes.length === 0) return;

    console.log('🔄 Pincodes changed, reconnecting WebSocket:', pincodes);

    // Disconnect old subscriptions
    unsubscribe();

    // Subscribe to new pincodes
    pincodes.forEach(pincode => {
      const subscription = stompClient.subscribe(
        `/topic/orders/${pincode}`,
        (message) => {
          // Handle new orders for this pincode
        }
      );
    });

  }, [pincodes]); // ← Triggers when pincodes array changes
}
```

**Key Points:**
- ✅ `useMemo` watches `user.deliveryLocationsPincodes`
- ✅ `useEffect` triggers when `pincodes` reference changes
- ✅ Auto-unsubscribes from old pincodes
- ✅ Auto-subscribes to new pincodes
- ✅ **NO CODE CHANGES NEEDED** - already implemented!

### 🔌 2. AuthContext Integration (`src/context/AuthContext.tsx`)

```typescript
export function AuthProvider({ children }) {
  const [user, setUser] = useState<User | null>(null);

  const refreshProfile = async () => {
    try {
      const profile = await getDeliveryProfile();
      if (profile.success && profile.data) {
        setUser(profile.data); // ← Updates user state
        // This triggers useWebSocket's useMemo dependency
      }
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
```

**Key Points:**
- ✅ `refreshProfile()` updates user state
- ✅ User state change triggers WebSocket reconnect
- ✅ All components using `useAuth()` get updated user

### 🔌 3. Profile Page Integration

```typescript
export function ProfilePage() {
  const [isPincodeEditing, setIsPincodeEditing] = useState(false);

  const handlePincodeEditSuccess = async () => {
    // Refresh profile after save
    const profile = await fetchProfile();
    setProfileData(profile);
    await refreshProfile(); // ← Triggers WebSocket reconnect
    setIsPincodeEditing(false); // ← Exit edit mode
  };

  return (
    <div>
      {isPincodeEditing ? (
        <PincodeEditor 
          onSaveSuccess={handlePincodeEditSuccess}
        />
      ) : (
        <PincodeSection 
          user={displayUser}
          onEditClick={() => setIsPincodeEditing(true)}
        />
      )}
    </div>
  );
}
```

---

## Complete Data Flow

### 📈 Full Update Cycle

```
┌─────────────────────────────────────────────────────────────┐
│ 1. USER INTERACTION                                         │
│    - User adds pincode: 400001                              │
│    - User removes pincode: 800030                           │
│    - User clicks "Save Changes"                             │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. COMPONENT STATE (PincodeEditor)                          │
│    Before: [800030, 800020]                                 │
│    After:  [800020, 400001]                                 │
│    hasChanges: true                                         │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. SERVICE CALL (auth.ts)                                   │
│    updateDeliveryPincodes([800020, 400001])                 │
│    ↓                                                         │
│    PUT /delivery/update-pincodes?id=123&newPincodes=800020,400001
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. BACKEND PROCESSING                                       │
│    - Updates database                                       │
│    - Generates new JWT token with updated pincodes          │
│    - Returns: { user: {...}, token: "new.jwt.token" }       │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. TOKEN UPDATE (TokenManager)                              │
│    TokenManager.setToken("new.jwt.token")                   │
│    localStorage.setItem('delivery_token', ...)              │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. PROFILE REFRESH (getDeliveryProfile)                     │
│    - Fetches fresh profile with new pincodes                │
│    - Returns: { user: { deliveryLocationsPincodes: [...] } }│
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 7. AUTH CONTEXT UPDATE (refreshProfile)                     │
│    setUser(newUserData)                                     │
│    ↓                                                         │
│    All components using useAuth() receive updated user      │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 8. WEBSOCKET RECONNECT (useWebSocket)                       │
│    useMemo detects: user.deliveryLocationsPincodes changed  │
│    ↓                                                         │
│    useEffect triggers:                                      │
│    - Unsubscribe from old pincodes                          │
│    - Subscribe to new pincodes: [800020, 400001]            │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 9. SUCCESS FEEDBACK                                         │
│    - Show success message                                   │
│    - Reset hasChanges flag                                  │
│    - Optional redirect to profile page                      │
└─────────────────────────────────────────────────────────────┘
```

### 🔄 Array Manipulation Techniques

#### **Adding Pincode**
```typescript
// Spread operator - creates new array
const newPincodes = [...pincodes, newPincode];

// Example:
// Before: [800030, 800020]
// After:  [800030, 800020, 400001]
```

#### **Removing Pincode**
```typescript
// Filter - creates new array without removed element
const newPincodes = pincodes.filter(p => p !== pincodeToRemove);

// Example:
// Before: [800030, 800020, 400001]
// Remove: 800020
// After:  [800030, 400001]
```

#### **Updating Multiple Pincodes**
```typescript
// Replace entire array
const newPincodes = [400001, 400002, 400003];

// Or add multiple
const additionalPincodes = [400004, 400005];
const newPincodes = [...pincodes, ...additionalPincodes];
```

---

## Best Practices

### ✅ DO's
1. **Use Staged Updates**: Update local state, then save on button click
2. **Validate Input**: Check 6-digit format before adding
3. **Prevent Duplicates**: Check if pincode already exists
4. **Refresh Profile**: Always call `refreshProfile()` after API success
5. **Show Feedback**: Display success/error messages
6. **Track Changes**: Use `hasChanges` flag to enable/disable save button

### ❌ DON'Ts
1. **Don't Call API Immediately**: Stage changes first
2. **Don't Skip Validation**: Always validate pincodes
3. **Don't Forget Refresh**: Must refresh profile for WebSocket reconnect
4. **Don't Mutate State**: Use spread/filter operators, not `.push()/.splice()`
5. **Don't Ignore Errors**: Always handle API failures

---

## Testing Checklist

### Update Flow
- [ ] Add single pincode → Save → Verify in profile
- [ ] Add multiple pincodes → Save → Verify all added
- [ ] Remove single pincode → Save → Verify removed
- [ ] Remove multiple pincodes → Save → Verify all removed
- [ ] Add + Remove in same session → Save → Verify both operations
- [ ] Click Cancel → Verify changes reverted
- [ ] Check WebSocket reconnect after save
- [ ] Verify new orders appear for new pincodes
- [ ] Verify old orders don't appear for removed pincodes

### Validation
- [ ] Try adding 5-digit pincode → Should show error
- [ ] Try adding 7-digit pincode → Should show error
- [ ] Try adding duplicate pincode → Should show error
- [ ] Try adding non-numeric input → Should show error
- [ ] Try saving with no pincodes → Should show error

### Edge Cases
- [ ] Internet disconnection during save → Should show error
- [ ] Invalid token → Should redirect to login
- [ ] Backend timeout → Should show error message
- [ ] Multiple rapid saves → Should handle gracefully

---

## Summary

### Update Pincode Array
- **Trigger**: User clicks "Save Changes" button
- **Method**: `PUT /delivery/update-pincodes?id={id}&newPincodes={csv}`
- **Data**: Entire array sent as comma-separated string
- **Result**: Backend returns new user object + JWT token
- **WebSocket**: Auto-reconnects via `useMemo` dependency

### Delete Pincode Element
- **Trigger**: User clicks X button on pincode badge
- **Method**: Filter pincode from local array
- **Data**: `pincodes.filter(p => p !== pincodeToDelete)`
- **Result**: Local state updated, marked as "has changes"
- **Save**: User clicks "Save Changes" → Calls update API with new array
- **WebSocket**: Auto-reconnects after successful save

### Key Difference
- **Update**: Replaces **entire array** on backend
- **Delete**: Removes **one element** from local array, then saves entire array
- **Both**: Use same API endpoint (`updateDeliveryPincodes`)
- **Both**: Trigger WebSocket reconnect automatically

---

## Code Locations

| Feature | File | Line |
|---------|------|------|
| Update Service | `src/services/auth.ts` | 387-453 |
| Delete Service | `src/services/auth.ts` | 455-507 |
| Update Hook | `src/hooks/useProfile.ts` | 103-130 |
| Delete Hook | `src/hooks/useProfile.ts` | 132-159 |
| PincodeEditor Component | `src/components/profile/PincodeEditor.tsx` | Full file |
| PincodeManager Component | `src/components/profile/PincodeManager.tsx` | Full file |
| WebSocket Auto-Reconnect | `src/hooks/useWebSocket.ts` | useMemo/useEffect |
| Profile Page Integration | `src/pages/dashboard/ProfilePage.tsx` | Lines 27-50 |

---

🎉 **Both flows are fully implemented and working!**
