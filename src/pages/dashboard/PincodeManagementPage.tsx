import { useNavigate } from 'react-router-dom';
import { PincodeEditor } from '../../components/profile/PincodeEditor';

/**
 * Dedicated page for managing delivery location pincodes
 * Accessible from profile or dashboard
 */
export function PincodeManagementPage() {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/dashboard/profile');
  };

  const handleSaveSuccess = () => {
    // Optionally redirect after successful save
    setTimeout(() => {
      navigate('/dashboard/profile');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <PincodeEditor 
          onBack={handleBack} 
          onSaveSuccess={handleSaveSuccess}
        />
      </div>
    </div>
  );
}
