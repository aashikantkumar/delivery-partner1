export interface JWTPayload {
  sub: string;                 // "testing122@gmail.com"
  email: string;               // "testing122@gmail.com"
  name: string;                // "aashikant"
  role: string;                // "DELIVERY-PARTNER"
  id: string;                  // "a8ed378f-af2c-4fdb-8f71-7b03fa20e0e2"
  phone?: string;              // "9504087953" - Made optional
  city?: string;               // "patna"
  state?: string;              // "bihar"
  address?: string;            // "slkjfufuf"
  licenseNumber?: string;      // Food partner license number
  certifications?: string; 
  chartId?: string;            // Food partner chart ID
  deliveryLocationsPincodes?: number[]; // [800030, 800020] - Note: lowercase 'c' (backend sends this)
  deliveryLocationsPinCodes?: number[]; // [800030, 800020] - Note: uppercase 'C' (for backward compatibility)
  iat: number;                 // Issued at timestamp
  exp?: number;                // Optional expiry timestamp (if added later)
}

export interface TokenValidation {
  isValid: boolean;
  isExpired: boolean;
  payload: JWTPayload | null;
  error?: string;
}