import type { User } from '../../../types/user';
import { PincodeManager } from '../PincodeManager';
import { Button } from '../../ui/button';
import { Edit } from 'lucide-react';

interface PincodeSectionProps {
  user: User;
  onEditClick?: () => void;
}

/**
 * Separate section for displaying delivery pincodes
 * Read-only view with edit button
 */
export const PincodeSection = ({ user, onEditClick }: PincodeSectionProps) => {
  return (
    <div className="relative">
      <PincodeManager 
        pincodes={user.deliveryLocationsPincodes || []} 
        onPincodesChange={() => {}} 
        isEditing={false}
      />
      
      {/* Edit Button Overlay */}
      {onEditClick && (
        <div className="absolute top-4 right-4">
          <Button
            onClick={onEditClick}
            size="sm"
            className="flex items-center space-x-2"
          >
            <Edit className="h-4 w-4" />
            <span>Edit Locations</span>
          </Button>
        </div>
      )}
    </div>
  );
};
