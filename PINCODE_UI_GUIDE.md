# Pincode UI - Visual Guide

## Display Mode (Read-Only)

```
┌─────────────────────────────────────────────────────────┐
│ 📍 Delivery Locations                                   │
│ Pincodes where you deliver                             │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌────────────────────────────────────────────────┐   │
│  │ 📍 800030  📍 800020  📍 800001                │   │
│  └────────────────────────────────────────────────┘   │
│                                                         │
│  ───────────────────────────────────────────────────   │
│  Total delivery locations: 3                            │
└─────────────────────────────────────────────────────────┘
```

## Edit Mode (With Add/Remove)

```
┌─────────────────────────────────────────────────────────┐
│ 📍 Delivery Locations                                   │
│ Add pincodes where you want to deliver orders          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌────────────────────────────────────────────────┐   │
│  │ 📍 800030 ✕  📍 800020 ✕  📍 800001 ✕         │   │
│  └────────────────────────────────────────────────┘   │
│                                                         │
│  ┌──────────────────────────────┐  ┌────────┐         │
│  │ Enter 6-digit pincode        │  │ + Add  │         │
│  └──────────────────────────────┘  └────────┘         │
│  ℹ Add all pincodes where you want to accept orders   │
│                                                         │
│  ───────────────────────────────────────────────────   │
│  Total delivery locations: 3                            │
└─────────────────────────────────────────────────────────┘
```

## With Error Message

```
┌─────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────┐  ┌────────┐         │
│  │ 80003                        │  │ + Add  │         │
│  └──────────────────────────────┘  └────────┘         │
│  ⚠ Pincode must be exactly 6 digits                   │
│  ℹ Add all pincodes where you want to accept orders   │
└─────────────────────────────────────────────────────────┘
```

## Features

### Visual Elements
- 📍 **MapPin Icon**: Shows location context
- 🔵 **Blue Badges**: Pincodes displayed as colored badges
- ✕ **Remove Button**: Click to remove pincode (edit mode only)
- ➕ **Add Button**: Add new pincode
- ⚠ **Error Icons**: Warning indicators
- ℹ **Help Text**: Contextual guidance

### Colors
- Badge Background: `bg-blue-100` (light blue)
- Badge Text: `text-blue-800` (dark blue)
- Hover: `hover:bg-blue-200`
- Error Text: `text-red-600`
- Error Border: `border-red-500`

### Layout
- Card with header and content sections
- Responsive grid for badges
- Flex layout for input + button
- Minimum height for empty state
- Border-top separator for summary

### Interactions
1. **Type**: Auto-filters to numbers only
2. **Length**: Max 6 digits
3. **Enter**: Submit on Enter key
4. **Click Add**: Submit on button click
5. **Click X**: Remove pincode
6. **Validation**: Real-time error display

### Empty States
- **Read Mode**: "No delivery locations set"
- **Edit Mode**: "No delivery locations added yet"

### Validation Messages
- ❌ "Please enter a pincode"
- ❌ "Pincode must be exactly 6 digits"
- ❌ "This pincode is already added"

## Integration Example

```typescript
// Read-only display
<PincodeManager 
  pincodes={[800030, 800020, 800001]} 
  onPincodesChange={() => {}} 
  isEditing={false}
/>

// Edit mode with handler
<PincodeManager 
  pincodes={formData.deliveryLocationsPinCodes || []} 
  onPincodesChange={(pincodes) => {
    setFormData(prev => ({ 
      ...prev, 
      deliveryLocationsPinCodes: pincodes 
    }))
  }}
  isEditing={true}
/>
```

## Component Props

```typescript
interface PincodeManagerProps {
  pincodes: number[];           // Array of pincode numbers
  onPincodesChange: (pincodes: number[]) => void;  // Callback
  isEditing?: boolean;          // Toggle edit mode
}
```

## State Management

```typescript
const [newPincode, setNewPincode] = useState('');  // Input value
const [error, setError] = useState('');             // Error message
```

## Key Functions

- `handleAddPincode()`: Validates and adds pincode
- `handleRemovePincode()`: Filters out removed pincode
- `handleKeyPress()`: Submit on Enter key
