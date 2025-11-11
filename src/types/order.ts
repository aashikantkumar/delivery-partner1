import { Food } from './food';
import { Thali } from './thali';

export interface User {
  id: string;
  phone: string;
  name: string;
  email: string;
  password: string;
  role: string;
  created_at?: string | null;
  username: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: number;
  authorities: Array<{
    authority: string;
  }>;
  accountNonExpired: boolean;
  accountNonLocked: boolean;
  credentialsNonExpired: boolean;
  enabled: boolean;
}
export interface LocationofUser{
  latitude:number;
  longitude:number;
}


export interface foodpartner{
  user1d:string;
  name:string;
  state:string;
  city:string;
  address:string;
  licenseNumber:string;
  certifications:string;
  chartId:string;
  imageUrl?:string;
  pincodes?:number;
}

export interface FoodPartnerDetails{
  id: string;
  phone: string;
  name: string;
  email: string;
  password: string;
  role: string;
  created_at?: string | null;
  username: string;
  address?: string;
  city?: string;
  state?: string;
  licenseNumber?: string;
  certifications?: string;
  imageUrl?: string;
  authorities: Array<{
    authority: string;
  }>;
  accountNonExpired: boolean;
  accountNonLocked: boolean;
  credentialsNonExpired: boolean;
  enabled: boolean;
}
export interface Order {
  orderId: string;
  user: User;
  foodIds: string[];
  thaliIds: string[] | null;
  quantity: number[];
  price: number;
  status: number;
  date: string;
  pincode: number;
  assigned: boolean;
  deliveryAddress: string | null;
  latitude: number;
  longitude: number;
  createdAt: string | null;
  Location: LocationofUser;
  FoodPartnerDetails:FoodPartnerDetails;
  foodpartner: foodpartner;
}

export interface FoodPartner {
  userId: string;
  name: string;
  state: string;
  city: string;
  address: string;
  licenseNumber: string;
  certifications: string;
  chartId: string;
}

export interface AssignedOrder {
  id: number;
  order: Order;
  foodPartner: FoodPartner;
}

export interface AcceptOrderResponse {
  message: string;
  orderId: string;
  deliveryPartnerId: string;
}

export interface OrderWithDetails extends Order {
  foodDetails: Food[];
  thaliDetails: Thali[];
}

// Enhanced order interface with detailed items
export interface EnhancedOrder extends Order {
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  type: 'food' | 'thali';
  category?: string;
  imageUrl?: string;
}

// 🎯 Updated UpdateOrderResponse to match your actual API response
export interface UpdateOrderResponse {
  orderId: string;
  user: User;
  foodIds: string[];
  thaliIds: string[];
  quantity: number[];
  price: number;
  status: number;
  date: string;
  pincode: number;
  assigned: boolean;
}

// You assigned Order interface to the response of accept order api
export interface AssignedOrderResponse {
  orderId: string;
  user: User;
  foodIds: string[];
  thaliIds: string[] | null;
  quantity: number[];
  price: number;
  status: number;
  date: string;
  pincode: number;
  assigned: boolean; // 🎯 Fixed: boolean instead of Boolean
}

// 🎯 Move enum and constants to the end and make sure they're properly exported
export const OrderStatus = {
  ORDER_PLACED: 0,      // Customer just placed order
  PREPARING: 1,         // Food is being prepared
  READY_FOR_DELIVERY: 2,// Ready for delivery partner to accept
  ON_THE_WAY: 3,        // Delivery partner accepted, on the way
  ORDER_TAKEN_FROM_FOODPARTNER: 4,         // Order taken from food partner
  DELIVERED: 5,                             // Order delivered
  CANCELLED: 6                              // Order cancelled
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

// 🎯 Updated labels to match customer experience
export const ORDER_STATUS_LABELS = {
  [OrderStatus.ORDER_PLACED]: 'Order Placed',
  [OrderStatus.PREPARING]: 'Preparing',
  [OrderStatus.READY_FOR_DELIVERY]: 'Ready for Delivery',
  [OrderStatus.ON_THE_WAY]: 'On the Way',
  [OrderStatus.ORDER_TAKEN_FROM_FOODPARTNER]: 'Order Taken From Food Partner',
  [OrderStatus.DELIVERED]: 'Delivered',
  [OrderStatus.CANCELLED]: 'Cancelled'
} as const;

// 🎯 Updated colors for new status mapping
export const ORDER_STATUS_COLORS = {
  [OrderStatus.ORDER_PLACED]: 'bg-gray-100 text-gray-800',
  [OrderStatus.PREPARING]: 'bg-yellow-100 text-yellow-800',
  [OrderStatus.READY_FOR_DELIVERY]: 'bg-orange-100 text-orange-800',
  [OrderStatus.ON_THE_WAY]: 'bg-blue-100 text-blue-800',
  [OrderStatus.ORDER_TAKEN_FROM_FOODPARTNER]: 'bg-green-100 text-green-800',
  [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
  [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800'
} as const;

// 🎯 Helper function to get customer status string (for reference)
export const getCustomerStatusString = (status: number): string => {
  switch (status) {
    case 0:
      return "order-placed";
    case 1:
      return "preparing";
    case 2:
      return "ready-for-delivery";
    case 3:
      return "on-the-way";
    case 4:
      return "ORDER_TAKEN_FROM_FOODPARTNER";
    case 5:
      return "ORDER_DELIVERED";
    case 6:
      return "ORDER_CANCELLED";
    default:
      return "unknown";
  }
};

// 🎯 Helper function for delivery partner actions (what they can do next)
export const getDeliveryPartnerActions = (currentStatus: number): string[] => {
  switch (currentStatus) {
    case OrderStatus.READY_FOR_DELIVERY:
      return ['Accept Order'];
    case OrderStatus.ON_THE_WAY:
      return ['ORDER_TAKEN_FROM_FOODPARTNER'];
    case OrderStatus.ORDER_TAKEN_FROM_FOODPARTNER:
      return ['Mark Delivered'];
    case OrderStatus.DELIVERED:
    case OrderStatus.CANCELLED:
      return []; // No more actions possible
    default:
      return [];
  }
};