import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import type { User } from '../../types/user';
import { profileUtils } from '../../utils/profileUtils';

// Components
import { ProfileHeader } from '../../components/profile/ProfileHeader';
import { ProfileNavigation } from '../../components/profile/ProfileNavigation';
import { ProfileActionButtons } from '../../components/profile/ProfileActionButtons';
import { ErrorMessage } from '../../components/ui/feedback/ErrorMessage';

// Section Components
import { PersonalInfoSection } from '../../components/profile/sections/PersonalInfoSection';
import { ProfessionalSection } from '../../components/profile/sections/ProfessionalSection';
import { LocationSection } from '../../components/profile/sections/LocationSection';
import { PincodeSection } from '../../components/profile/sections/PincodeSection';

// Form Components
import { PersonalInfoForm } from '../../components/profile/forms/PersonalInfoForm';
import { ProfessionalForm } from '../../components/profile/forms/ProfessionalForm';
import { LocationForm } from '../../components/profile/forms/LocationForm';
import { PincodeForm } from '../../components/profile/forms/PincodeForm';
import { PincodeEditor } from '../../components/profile/PincodeEditor';

export function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const { loading, error, updateProfile, fetchProfile, clearError } = useProfile();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isPincodeEditing, setIsPincodeEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [profileData, setProfileData] = useState<User | null>(null);

  // Fetch profile data when component mounts
  useEffect(() => {
    const loadProfile = async () => {
      console.log('🏠 ProfilePage: Loading initial profile...');
      const profile = await fetchProfile();
      const parsedProfile = profileUtils.parseProfileData(profile);
      if (parsedProfile) {
        console.log('✅ ProfilePage: Initial profile loaded, pincodes:', parsedProfile.deliveryLocationsPincodes);
        setProfileData(parsedProfile);
      }
    };

    loadProfile();
  }, [fetchProfile]);

  // Pre-fill form data whenever profile data changes
  useEffect(() => {
    const currentUser = profileData || user;
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        licenseNumber: currentUser.licenseNumber || '',
        state: currentUser.state || '',
        city: currentUser.city || '',
        certifications: currentUser.certifications || '',
        chartId: currentUser.chartId || '',
        address: currentUser.address || '',
        pincode: Array.isArray(currentUser.pincode) ? currentUser.pincode : [],
        deliveryLocationsPincodes: currentUser.deliveryLocationsPincodes || []
      });
    }
  }, [profileData, user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    clearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    // Exclude pincode fields from profile update
    const { deliveryLocationsPincodes, pincode, ...profileOnlyData } = formData;
    
    const updatedUser = await updateProfile(profileOnlyData);
    if (updatedUser) {
      const parsedUpdatedUser = profileUtils.parseProfileData(updatedUser);
      setProfileData(parsedUpdatedUser);
      await refreshProfile();
      setIsEditingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    const currentUser = profileData || user;
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        licenseNumber: currentUser.licenseNumber || '',
        state: currentUser.state || '',
        city: currentUser.city || '',
        certifications: currentUser.certifications || '',
        address: currentUser.address || '',
        pincode: Array.isArray(currentUser.pincode) ? currentUser.pincode : [],
        deliveryLocationsPincodes : currentUser.deliveryLocationsPincodes || []
      });
    }
    setIsEditingProfile(false);
    clearError();
  };

  const handleEditProfileToggle = () => {
    if (isEditingProfile) {
      handleCancelEdit();
    } else {
      setIsEditingProfile(true);
    }
  };

  const displayUser = profileData || user;

  if (!displayUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-sm p-8 text-center max-w-md w-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-lg font-medium text-gray-900 mb-2">Loading profile...</div>
          {loading && <div className="text-sm text-gray-500">Fetching profile data...</div>}
        </div>
      </div>
    );
  }

  const profileCompletion = profileUtils.calculateCompletion(displayUser);

  const handlePincodeEditClick = () => {
    setIsPincodeEditing(true);
  };

  const handlePincodeEditBack = () => {
    setIsPincodeEditing(false);
  };

  const handlePincodeEditSuccess = async () => {
    console.log('✅ Pincode save success - refreshing profile view');
    
    // Wait a bit for AuthContext to update, then sync
    // PincodeEditor already called refreshProfile(), we just need to wait for React state update
    setTimeout(async () => {
      console.log('🔄 ProfilePage: Fetching latest profile data...');
      const profile = await fetchProfile();
      const parsedProfile = profileUtils.parseProfileData(profile);
      if (parsedProfile) {
        console.log('📥 ProfilePage: Updated profile data, pincodes:', parsedProfile.deliveryLocationsPincodes);
        setProfileData(parsedProfile);
      }
    }, 100);
    
    setIsPincodeEditing(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Show navigation only when not editing pincodes */}
      {!isPincodeEditing && (
        <ProfileNavigation isEditing={isEditingProfile} onEditToggle={handleEditProfileToggle} />
      )}
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isPincodeEditing && (
          <ProfileHeader user={displayUser} profileCompletion={profileCompletion} />
        )}

        {error && <ErrorMessage message={error} onDismiss={clearError} />}

        {isPincodeEditing ? (
          /* Pincode Editing Mode - Completely Separate */
          <PincodeEditor 
            onBack={handlePincodeEditBack}
            onSaveSuccess={handlePincodeEditSuccess}
          />
        ) : isEditingProfile ? (
          /* Profile Editing Mode - Excludes Pincodes */
          <form onSubmit={handleSubmit} className="space-y-6">
            <PersonalInfoForm formData={formData} onChange={handleInputChange} />
            <ProfessionalForm formData={formData} onChange={handleInputChange} />
            <LocationForm formData={formData} onChange={handleInputChange} />
            {/* PincodeForm removed from profile edit mode */}
            <ProfileActionButtons 
              loading={loading} 
              onCancel={handleCancelEdit} 
              onSubmit={handleSubmit} 
            />
          </form>
        ) : (
          /* View Mode - Shows Everything with Separate Edit Buttons */
          <div className="space-y-6">
            <PersonalInfoSection user={displayUser} />
            <ProfessionalSection user={displayUser} />
            <LocationSection user={displayUser} />
            <PincodeSection user={displayUser} onEditClick={handlePincodeEditClick} />
          </div>
        )}
      </div>
    </div>
  );
}
