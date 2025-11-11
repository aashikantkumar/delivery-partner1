
export interface User {
  id: string;
  phone?: string; // Made optional for compatibility
  name: string;
  email: string;
  password?: string;
  role: string; // "DELIVERY-PARTNER"
  created_at?: string; // e.g. "2025-10-08 06:54:05"
  username?: string;
  authorities?: Authority[];
  accountNonExpired?: boolean;
  accountNonLocked?: boolean;
  credentialsNonExpired?: boolean;
  enabled?: boolean;
  isActive?: boolean; // User active status
  // Location and delivery info
  address?: string;
  city?: string;
  state?: string;
  pincode?: number[];
  deliveryLocationsPincodes?: number[]; // Array of pincodes
  // Professional info
  licenseNumber?: string;
  certifications?: string;
  chartId?: string;
}

export interface Authority {
  authority: string; // e.g. "ROLE_DELIVERY-PARTNER"
}

// ----- API Profile Response -----
export interface APIProfileResponse {
  user: User;
  token: string;
}

// ----- Service Profile Response -----
export interface ProfileResponse {
  success: boolean;
  data?: User;
  error?: string;
}

