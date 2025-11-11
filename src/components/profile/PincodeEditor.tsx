import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateDeliveryPincodes, deleteDeliveryPincode } from '../../services/auth';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { ArrowLeft, Save, AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';
import { PincodeManager } from './PincodeManager';

interface PincodeEditorProps {
  onBack?: () => void;
  onSaveSuccess?: () => void;
}

/**
 * Dedicated component for editing delivery pincodes
 * Separate from main profile editing
 */
export function PincodeEditor({ onBack, onSaveSuccess }: PincodeEditorProps) {
  const { user, refreshProfile } = useAuth();
  const [pincodes, setPincodes] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize pincodes from user on mount and when user.deliveryLocationsPincodes changes
  useEffect(() => {
    const userPincodes = user?.deliveryLocationsPincodes || [];
    console.log('🔄 useEffect triggered - User pincodes:', userPincodes);
    console.log('🔄 Setting local pincodes to:', userPincodes);
    
    setPincodes([...userPincodes]);
    setHasChanges(false);
  }, [user?.deliveryLocationsPincodes?.length, user?.deliveryLocationsPincodes?.join(',')]); // Watch array content, not reference

  const handlePincodesChange = (newPincodes: number[]) => {
    setPincodes(newPincodes);
    setHasChanges(true);
    setError(null);
    setSuccess(false);
  };

  /**
   * Handle immediate pincode deletion
   * Calls DELETE endpoint directly when X button is clicked
   */
  const handleDeletePincode = async (pincode: number) => {
    console.log('🗑️ Delete pincode clicked:', pincode);
    
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      console.log('📡 Calling deleteDeliveryPincode API...');
      const result = await deleteDeliveryPincode(pincode);
      
      console.log('📥 Delete API Result:', result);

      if (result.success) {
        console.log('✅ Pincode deleted successfully');
        
        // Refresh profile to get updated data and token
        // This will trigger the useEffect to sync pincodes
        console.log('🔄 Refreshing profile...');
        await refreshProfile();
        console.log('✅ Profile refreshed - pincodes will auto-sync from useEffect');
        
        setSuccess(true);
        setHasChanges(false); // Reset changes flag after successful delete
        
        // Call success callback to navigate back and refresh profile view
        // Same as handleSave does
        if (onSaveSuccess) {
          console.log('📞 Calling onSaveSuccess callback after delete');
          setTimeout(() => {
            onSaveSuccess();
          }, 1500);
        }
      } else {
        console.error('❌ Delete failed:', result.error);
        setError(result.error || 'Failed to delete pincode');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('❌ Error deleting pincode:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    console.log('🔘 Save button clicked');
    console.log('Current pincodes:', pincodes);
    console.log('Has changes:', hasChanges);
    
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      console.log('💾 Saving pincodes:', pincodes);
      
      // Validate pincodes array
      if (!pincodes || pincodes.length === 0) {
        console.warn('⚠️ No pincodes to save');
        setError('Please add at least one pincode');
        setLoading(false);
        return;
      }
      
      // Call API to update pincodes
      console.log('📡 Calling updateDeliveryPincodes API...');
      const result = await updateDeliveryPincodes(pincodes);
      
      console.log('📥 API Result:', result);

      if (result.success) {
        console.log('✅ Pincodes saved successfully');
        setSuccess(true);
        setHasChanges(false);
        
        // Refresh profile to get updated data and token
        console.log('🔄 Refreshing profile...');
        await refreshProfile();
        console.log('✅ Profile refreshed');
        
        // Call success callback after a short delay
        if (onSaveSuccess) {
          console.log('📞 Calling onSaveSuccess callback');
          setTimeout(() => {
            onSaveSuccess();
          }, 1500);
        }
      } else {
        console.error('❌ Save failed:', result.error);
        setError(result.error || 'Failed to update pincodes');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('❌ Error saving pincodes:', errorMessage);
      console.error('Full error:', err);
      setError(errorMessage);
    } finally {
      console.log('✅ Setting loading to false');
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    console.log('🔙 Cancel button clicked');
    console.log('Current local pincodes:', pincodes);
    console.log('User profile pincodes:', user?.deliveryLocationsPincodes);
    
    // Reset state
    setHasChanges(false);
    setError(null);
    setSuccess(false);
    setLoading(true);
    
    try {
      // Refresh profile to get latest data from server
      console.log('🔄 Refreshing profile before going back...');
      await refreshProfile();
      console.log('✅ Profile refreshed with latest data');
    } catch (err) {
      console.error('❌ Error refreshing profile:', err);
    } finally {
      setLoading(false);
    }
    
    console.log('✅ State reset complete');
    
    // Navigate back immediately (this will unmount the component and show profile view)
    if (onBack) {
      console.log('📤 Calling onBack to return to profile view');
      onBack();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {onBack && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              disabled={loading}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Manage Delivery Locations
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Add or remove pincodes where you want to deliver orders
            </p>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Delivery locations updated successfully! Profile has been refreshed with the latest data.
          </AlertDescription>
        </Alert>
      )}

      {/* Error Message */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Pincode Manager */}
      <PincodeManager
        pincodes={pincodes}
        onPincodesChange={handlePincodesChange}
        onDeletePincode={handleDeletePincode}
        isEditing={true}
      />

      {/* Debug Info (Remove in production) */}
      <div className="bg-gray-100 p-3 rounded text-xs font-mono space-y-1">
        <div className="font-semibold text-gray-700">🐛 PincodeEditor Debug:</div>
        <div>Loading: {loading ? '✅' : '❌'}</div>
        <div>HasChanges: {hasChanges ? '✅' : '❌'}</div>
        <div>Success: {success ? '✅' : '❌'}</div>
        <div>Pincodes Count: {pincodes.length}</div>
        <div>Delete Mode: ✅ Immediate (DELETE endpoint)</div>
        <div>Button Disabled: {(loading || !hasChanges || success) ? '✅ (disabled)' : '❌ (enabled)'}</div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t">
        <div className="text-sm text-gray-600">
          {hasChanges && !success && (
            <span className="text-orange-600 font-medium">
              ⚠ You have unsaved changes
            </span>
          )}
        </div>
        
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading || !hasChanges || success}
            className="flex items-center space-x-2"
            type="button"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Changes</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-blue-900 mb-2">
          ℹ️ How It Works
        </h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li><strong>Add Pincode:</strong> Enter 6-digit pincode → Click "Add" → Click "Save Changes"</li>
          <li><strong>Delete Pincode:</strong> Click ❌ button → Pincode deleted immediately (no save needed)</li>
          <li>Your profile and WebSocket connection will auto-refresh after any change</li>
          <li>The system will update your authentication token automatically</li>
        </ul>
      </div>
    </div>
  );
}
