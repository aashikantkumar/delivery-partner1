import type { User } from '../../../types/user';
import { PincodeManager } from '../PincodeManager';

interface PincodeFormProps {
  formData: Partial<User>;
  onPincodesChange: (pincodes: number[]) => void;
}

/**
 * Separate form for editing delivery pincodes
 * Edit mode with validation
 */
export const PincodeForm = ({ formData, onPincodesChange }: PincodeFormProps) => (
  <PincodeManager 
    pincodes={formData.deliveryLocationsPincodes || []} 
    onPincodesChange={onPincodesChange}
    isEditing={true}
  />
);
