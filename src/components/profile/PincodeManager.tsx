import { useState } from 'react';
import { X, Plus, MapPin } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

interface PincodeManagerProps {
  pincodes: number[];
  onPincodesChange: (pincodes: number[]) => void;
  isEditing?: boolean;
  onDeletePincode?: (pincode: number) => void | Promise<void>; // Add delete handler prop
}

export function PincodeManager({ pincodes, onPincodesChange, isEditing = false, onDeletePincode }: PincodeManagerProps) {
  const [newPincode, setNewPincode] = useState('');
  const [error, setError] = useState('');

  // Debug logging
  console.log('PincodeManager rendered:', {
    pincodesCount: pincodes.length,
    pincodes: pincodes,
    isEditing: isEditing
  });

  const handleAddPincode = () => {
    setError('');
    
    // Validate pincode
    if (!newPincode.trim()) {
      setError('Please enter a pincode');
      return;
    }

    const pincodeNum = parseInt(newPincode.trim());
    
    // Validate Indian pincode (6 digits)
    if (isNaN(pincodeNum) || newPincode.trim().length !== 6) {
      setError('Pincode must be exactly 6 digits');
      return;
    }

    // Check for duplicates
    if (pincodes.includes(pincodeNum)) {
      setError('This pincode is already added');
      return;
    }

    // Add pincode
    onPincodesChange([...pincodes, pincodeNum]);
    setNewPincode('');
  };

  const handleRemovePincode = (pincode: number) => {
    console.log('🗑️ Removing pincode:', pincode);
    console.log('Current pincodes:', pincodes);
    
    // If delete handler is provided (immediate delete), use it
    if (onDeletePincode) {
      console.log('Using immediate delete handler (DELETE endpoint)');
      onDeletePincode(pincode);
    } else {
      // Otherwise use staged delete (update local state only)
      console.log('Using staged delete (local state update)');
      const updatedPincodes = pincodes.filter(p => p !== pincode);
      console.log('Updated pincodes:', updatedPincodes);
      onPincodesChange(updatedPincodes);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddPincode();
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center space-x-2">
          <MapPin className="h-5 w-5 text-blue-600" />
          <CardTitle>Delivery Locations</CardTitle>
        </div>
        <CardDescription>
          {isEditing 
            ? 'Add pincodes where you want to deliver orders' 
            : 'Pincodes where you deliver'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Display pincodes */}
        <div className="flex flex-wrap gap-2 min-h-[60px] p-3 border rounded-lg bg-gray-50">
          {pincodes.length > 0 ? (
            pincodes.map((pincode) => (
              <Badge
                key={pincode}
                variant="secondary"
                className="h-8 px-3 text-sm font-medium bg-blue-100 text-blue-800 hover:bg-blue-200 flex items-center gap-2"
              >
                <MapPin className="h-3 w-3" />
                <span>{pincode}</span>
                {isEditing && (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('Delete button clicked for pincode:', pincode);
                      handleRemovePincode(pincode);
                    }}
                    className="ml-1 hover:bg-red-100 hover:text-red-600 rounded-full p-0.5 transition-all duration-200 cursor-pointer"
                    type="button"
                    aria-label={`Remove pincode ${pincode}`}
                  >
                    <X className="h-3.5 w-3.5 stroke-2" />
                  </button>
                )}
              </Badge>
            ))
          ) : (
            <div className="flex items-center justify-center w-full text-gray-400 text-sm">
              {isEditing ? 'No delivery locations added yet' : 'No delivery locations set'}
            </div>
          )}
        </div>

        {/* Add pincode input - only show when editing */}
        {isEditing && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Enter 6-digit pincode"
                  value={newPincode}
                  onChange={(e) => {
                    setError('');
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setNewPincode(value);
                  }}
                  onKeyPress={handleKeyPress}
                  maxLength={6}
                  className={error ? 'border-red-500' : ''}
                />
              </div>
              <Button
                type="button"
                onClick={handleAddPincode}
                size="default"
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
            {error && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <span className="text-red-600">⚠</span>
                {error}
              </p>
            )}
            <p className="text-xs text-gray-500">
              Add all pincodes where you want to accept delivery orders
            </p>
          </div>
        )}

        {/* Summary */}
        <div className="pt-3 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Total delivery locations:</span>
            <span className="font-semibold text-blue-600">{pincodes.length}</span>
          </div>
        </div>

        {/* Debug Panel - Shows isEditing state */}
        <div className="bg-yellow-50 border border-yellow-200 rounded p-3 space-y-1 text-xs">
          <div className="font-semibold text-yellow-800">🐛 PincodeManager Debug:</div>
          <div className="text-yellow-700">
            <span className="font-medium">isEditing:</span> {isEditing ? '✅ TRUE (delete buttons should show)' : '❌ FALSE (read-only mode)'}
          </div>
          <div className="text-yellow-700">
            <span className="font-medium">Delete Mode:</span> {onDeletePincode ? '🔴 IMMEDIATE (DELETE /delete-pincode)' : '🟡 STAGED (local state only)'}
          </div>
          <div className="text-yellow-700">
            <span className="font-medium">Pincodes:</span> [{pincodes.join(', ')}]
          </div>
          <div className="text-yellow-700">
            <span className="font-medium">Pincodes Count:</span> {pincodes.length}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
